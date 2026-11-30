# Plain Filing

Free, sourced plain-English summaries of public SEC filings. Information only — not financial advice, no price targets, no recommendation to buy or sell.

The live page is at https://porkwrld999.github.io/plain-filing/

## What is on the page

- Plain-word summaries of the newest SEC filings, each linked to the original filing.
- A compact TradingView price display for NASDAQ: SIDU (free quotes may be delayed).
- A plain list of places where someone could buy shares (Robinhood, Fidelity, Charles Schwab, E*TRADE, Interactive Brokers). Not a recommendation; the site earns no commission and places no orders.

## How it works

- Filings come from the SEC's free EDGAR API. No key, no sign-in, no cost.
- A free local open model rewrites each filing into short bullets and a plain-language note.
- Every card links to the original filing. The summary is checked for advice language and for numbers that do not appear in the source.
- The example on the page covers Sidus Space (SIDU), three filings from November 2026.

## Rebuild

The generator lives on the local PC at `C:\Users\beast\AppuBot\manager\outbox\plain-filing\build.ps1`:

```
powershell.exe -NoProfile -ExecutionPolicy Bypass -File build.ps1 -Symbol SIDU -Count 3
```

It writes `SIDU Plain Filing.html`, `SIDU-plain-filing.json` and the raw source text under `source-text/`. The published page is kept at `outbox\plain-filing\site\index.html` on the local PC.

## Limits

Machine summaries can be wrong. Always check the original filing. Quote data comes from TradingView and may be delayed. Nothing here is a recommendation to buy or sell anything.
