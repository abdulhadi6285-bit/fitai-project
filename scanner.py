"""
Crypto strategy scanner — PAPER / RESEARCH ONLY. No real money, no API keys.

What it does:
  1. Connects to a crypto exchange's FREE public data (read-only, no login).
  2. Pulls every liquid <COIN>/USDT market.
  3. Backtests a moving-average crossover strategy on each coin's recent history.
  4. Ranks coins by how that strategy WOULD HAVE performed.

IMPORTANT: This shows past performance only. It does NOT predict the future.
The top coin is often just whatever trended hardest recently. Always compare
the strategy return against buy-and-hold (printed below) before trusting it.
"""

import time
import ccxt
import pandas as pd

# ----------------------------- CONFIG ------------------------------------
EXCHANGE_ID  = "binance"   # if this fails in your region, try: "kraken", "coinbaseadvanced", "kucoin"
QUOTE        = "USDT"      # quote currency to scan against (use "USD" for kraken/coinbase)
TIMEFRAME    = "1d"        # candle size: "1d" daily, "4h", "1h" ...
LOOKBACK     = 365         # how many candles of history to test on
FAST_MA      = 20          # short moving average window
SLOW_MA      = 50          # long  moving average window
FEE          = 0.001       # 0.1% fee charged on each buy and each sell (realistic)
MIN_VOLUME   = 1_000_000   # skip illiquid junk: min 24h quote volume (in QUOTE units)
TOP_N        = 25          # how many results to print
# -------------------------------------------------------------------------


def get_exchange():
    ex = getattr(ccxt, EXCHANGE_ID)({"enableRateLimit": True})
    ex.load_markets()
    return ex


def liquid_symbols(ex):
    """Return active spot SYMBOL/QUOTE pairs above the volume floor."""
    tickers = ex.fetch_tickers()
    out = []
    for sym, mkt in ex.markets.items():
        if not mkt.get("active"):
            continue
        if mkt.get("quote") != QUOTE or not mkt.get("spot", True):
            continue
        t = tickers.get(sym, {})
        qv = t.get("quoteVolume") or 0
        if qv >= MIN_VOLUME:
            out.append((sym, qv))
    # most-liquid first
    out.sort(key=lambda x: x[1], reverse=True)
    return [s for s, _ in out]


def backtest_ma_crossover(df):
    """
    Long when FAST MA is above SLOW MA, flat otherwise.
    Returns a dict of metrics, or None if not enough data.
    """
    if len(df) < SLOW_MA + 5:
        return None

    df = df.copy()
    df["fast"] = df["close"].rolling(FAST_MA).mean()
    df["slow"] = df["close"].rolling(SLOW_MA).mean()

    # position: 1 = in the market, 0 = out. Shift by 1 so we act on
    # yesterday's signal at today's open (no look-ahead cheating).
    df["pos"] = (df["fast"] > df["slow"]).astype(int).shift(1).fillna(0)

    df["mkt_ret"]  = df["close"].pct_change().fillna(0)
    df["strat_ret"] = df["pos"] * df["mkt_ret"]

    # subtract fees whenever the position changes (a trade happened)
    trades = df["pos"].diff().abs().fillna(0)
    df["strat_ret"] -= trades * FEE
    n_trades = int(trades.sum())

    strat_growth = (1 + df["strat_ret"]).prod()
    hold_growth  = (1 + df["mkt_ret"]).prod()

    # win rate over the days we were actually in the market
    in_mkt = df[df["pos"] == 1]["strat_ret"]
    win_rate = (in_mkt > 0).mean() * 100 if len(in_mkt) else 0

    # crude max drawdown of the strategy equity curve
    equity = (1 + df["strat_ret"]).cumprod()
    drawdown = (equity / equity.cummax() - 1).min() * 100

    return {
        "strat_return_%": round((strat_growth - 1) * 100, 1),
        "buyhold_%":      round((hold_growth  - 1) * 100, 1),
        "edge_vs_hold_%": round((strat_growth - hold_growth) * 100, 1),
        "max_drawdown_%": round(drawdown, 1),
        "win_rate_%":     round(win_rate, 1),
        "trades":         n_trades,
    }


def main():
    print(f"Connecting to {EXCHANGE_ID}…")
    ex = get_exchange()

    symbols = liquid_symbols(ex)
    print(f"Found {len(symbols)} liquid {QUOTE} pairs. Backtesting "
          f"{FAST_MA}/{SLOW_MA} MA crossover on {TIMEFRAME} candles "
          f"({LOOKBACK} bars)…\n")

    rows = []
    for i, sym in enumerate(symbols, 1):
        try:
            ohlcv = ex.fetch_ohlcv(sym, timeframe=TIMEFRAME, limit=LOOKBACK)
            if not ohlcv:
                continue
            df = pd.DataFrame(ohlcv, columns=["ts", "open", "high", "low", "close", "vol"])
            res = backtest_ma_crossover(df)
            if res:
                res["symbol"] = sym
                rows.append(res)
        except Exception as e:
            print(f"  skip {sym}: {e}")
        # gentle on the API + a progress ping
        if i % 25 == 0:
            print(f"  …scanned {i}/{len(symbols)}")
        time.sleep(ex.rateLimit / 1000)

    if not rows:
        print("No results — try a different EXCHANGE_ID or lower MIN_VOLUME.")
        return

    table = pd.DataFrame(rows).set_index("symbol")
    table = table.sort_values("strat_return_%", ascending=False)

    cols = ["strat_return_%", "buyhold_%", "edge_vs_hold_%",
            "max_drawdown_%", "win_rate_%", "trades"]
    print(f"\n===== TOP {TOP_N} (by strategy return, PAST performance only) =====\n")
    print(table[cols].head(TOP_N).to_string())

    table[cols].to_csv("scan_results.csv")
    print("\nFull results saved to scan_results.csv")
    print("\nReminder: 'edge_vs_hold_%' is the honest number — it shows whether the")
    print("strategy actually beat just buying and holding the coin. Often it doesn't.")


if __name__ == "__main__":
    main()
