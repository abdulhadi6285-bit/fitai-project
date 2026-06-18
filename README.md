# FitAI — AI Clothing Recommendation & Virtual Try-On

A web app that recommends clothing based on your body measurements, shows a
size-accurate 3D body model, and uses AI to realistically put a selected
garment onto a photo of you.

**Live demo:** _(paste your Render URL here once deployed)_

> ⏳ **Note for first visit:** the demo is hosted on a free tier that sleeps
> when idle. The first page load after a quiet period takes ~50 seconds to
> wake up — just wait or refresh once and it loads normally after that.

## Features
- **Smart recommendations** from a curated catalog (LAMA Retail), scored to your measurements.
- **3D body model** (Three.js) that changes shape with your size and the selected garment.
- **AI virtual try-on** — powered by the IDM-VTON model on Hugging Face. Upload a
  photo, pick an item, and the AI fits the garment onto you (your original face is
  preserved). Then download the result.

> The AI try-on relies on a free, shared Hugging Face GPU. It works when a GPU is
> available; if it's busy it shows a "try again" message. The rest of the app
> always works.

## Tech
- **Frontend:** React + Vite + Three.js
- **Backend:** Flask (Python), OpenCV for face blending, `gradio_client` to call Hugging Face
- **Deployment:** single service — Flask serves the built React app and the `/api` routes under one URL.

## Run locally
```bash
# Backend  →  http://localhost:5001
cd backend
pip install -r requirements.txt
python app.py

# Frontend (separate terminal)  →  http://localhost:3000
cd frontend
npm install
npm run dev
```

## Deploy (Render, free)
The repo includes `render.yaml`, so on [render.com](https://render.com):
**New → Blueprint → connect this repo → Apply.** Render builds it and gives you a
public URL. (Remember to run `npm run build` in `frontend/` and commit the updated
`frontend/dist/` whenever you change the frontend.)
