import { useEffect, useRef } from "react";

// Compute objectFit:cover transform so canvas coords match the <img> display
function coverTransform(imgW, imgH, dispW, dispH) {
  const scale  = Math.max(dispW / imgW, dispH / imgH);
  const offX   = (dispW - imgW * scale) / 2;
  const offY   = (dispH - imgH * scale) / 2;
  return { scale, offX, offY };
}

// Map a point from original image coords → display coords
function toDisplay(x, y, t) {
  return { x: x * t.scale + t.offX, y: y * t.scale + t.offY };
}

function loadImg(src, crossOrigin = null) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.onload  = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function removeWhiteBg(imageData) {
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (r > 220 && g > 220 && b > 220) {
      d[i + 3] = 0;
    } else if (r > 190 && g > 190 && b > 190) {
      d[i + 3] = Math.round(((Math.min(r, g, b) - 190) / 30) * 255);
    }
  }
  return imageData;
}

async function drawClothingAt(ctx, item, x, y, w, h, dispW) {
  try {
    const clothImg = await loadImg(item.img, "anonymous");
    const off  = document.createElement("canvas");
    off.width  = clothImg.width;
    off.height = clothImg.height;
    const octx = off.getContext("2d");
    octx.drawImage(clothImg, 0, 0);
    removeWhiteBg(octx.getImageData(0, 0, off.width, off.height));
    // putImageData requires re-fetching after mutation
    const id = octx.getImageData(0, 0, off.width, off.height);
    removeWhiteBg(id);
    octx.putImageData(id, 0, 0);

    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.drawImage(off, x, y, w, h);
    ctx.restore();
  } catch {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = colorForItem(item.color);
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Label bar
  ctx.save();
  ctx.fillStyle = "rgba(17,16,16,0.85)";
  ctx.fillRect(x, y + h - 30, w, 30);
  ctx.fillStyle = "#C9A84C";
  ctx.font = `bold ${Math.round(dispW * 0.022)}px monospace`;
  ctx.textAlign = "center";
  ctx.fillText(`${item.brand} · ${item.name}`, x + w / 2, y + h - 10);
  ctx.restore();
}

export default function ClothingOverlay({ item, photoSrc }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!item?.img || !photoSrc || !canvasRef.current) return;
    let cancelled = false;

    const canvas  = canvasRef.current;
    const ctx     = canvas.getContext("2d");

    async function run() {
      // ── 1. Load photo to know its natural dimensions ────────
      const userImg = await loadImg(photoSrc);
      if (cancelled) return;

      const imgW = userImg.naturalWidth  || userImg.width;
      const imgH = userImg.naturalHeight || userImg.height;

      // ── 2. Set canvas to match the *displayed* container size ─
      //    getBoundingClientRect gives the true rendered px size even when
      //    clientWidth/clientHeight haven't updated yet after mount.
      const rect  = canvas.getBoundingClientRect();
      const dispW = Math.round(rect.width)  || canvas.parentElement?.clientWidth  || 560;
      const dispH = Math.round(rect.height) || canvas.parentElement?.clientHeight || 420;
      canvas.width  = dispW;
      canvas.height = dispH;

      // Transform: original image coords → display coords
      const T = coverTransform(imgW, imgH, dispW, dispH);

      // ── 3. Default fallback box (fixed position in image coords) ─
      let box = {
        x: imgW * 0.14,
        y: imgH * 0.22,
        w: imgW * 0.72,
        h: imgH * 0.50,
      };

      // ── 4. MediaPipe pose detection ──────────────────────────
      try {
        const { Pose } = await import("@mediapipe/pose");
        if (cancelled) return;

        const pose = new Pose({
          locateFile: (f) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${f}`,
        });
        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: false,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        await new Promise((resolve) => {
          pose.onResults((results) => {
            if (cancelled) { resolve(); return; }

            const lm = results.poseLandmarks;
            if (lm && lm.length >= 25) {
              const ls = lm[11], rs = lm[12];  // shoulders
              const lh = lm[23], rh = lm[24];  // hips

              const midX   = ((ls.x + rs.x) / 2) * imgW;
              const topY   = Math.min(ls.y, rs.y) * imgH;
              const botY   = Math.max(lh.y, rh.y) * imgH;
              const span   = Math.abs(ls.x - rs.x) * imgW;
              const pad    = span * 0.30;

              box = {
                x: Math.max(0, midX - (span / 2 + pad)),
                y: Math.max(0, topY - span * 0.10),
                w: Math.min(span + pad * 2, imgW),
                h: (botY - topY) * 1.20,
              };
            }
            resolve();
          });
          pose.send({ image: userImg }).catch(() => resolve());
        });

        pose.close();
      } catch {
        // MediaPipe unavailable — use fallback box
      }

      if (cancelled) return;

      // ── 5. Convert box from image coords → display coords ────
      const tl = toDisplay(box.x,         box.y,         T);
      const br = toDisplay(box.x + box.w, box.y + box.h, T);

      const dx = tl.x;
      const dy = tl.y;
      const dw = br.x - tl.x;
      const dh = br.y - tl.y;

      // ── 6. Draw clothing in display-space ────────────────────
      ctx.clearRect(0, 0, dispW, dispH);
      await drawClothingAt(ctx, item, dx, dy, dw, dh, dispW);
    }

    run().catch(console.error);
    return () => { cancelled = true; };
  }, [item, photoSrc]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute", inset: 0,
        width: "100%", height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}

function colorForItem(c) {
  const m = {
    White:"#E8E2D9", Beige:"#D4C5A9", Navy:"#1B2A4A", Black:"#2A2A2A",
    Sand:"#C8B89A", Charcoal:"#3A3A3A", Cream:"#F0EDE6", Champagne:"#D4B896",
    Olive:"#6B7A5E", Camel:"#C8965A", Indigo:"#2C4070", Ivory:"#EEE8DE",
    Pink:"#E8A0A0", Maroon:"#6B1A1A", Grey:"#888888", Brown:"#6B4226", Coffee:"#6F4E37",
  };
  return m[c] || "#888888";
}
