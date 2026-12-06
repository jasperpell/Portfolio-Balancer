# Portfolio Rebalancer

Compare a portfolio with a target mix of stocks, crypto, and retirement, and see the dollars to move.

Portfolio Rebalancer is a single-page app for a quick allocation check across three sleeves. Load what you hold, set the mix you want, and the page shows the gap in dollars. CSV files are parsed in the browser, and the session is stored in `localStorage` on this machine.

## Features

- **Three sleeves.** Stocks, crypto, and retirement. Upload a CSV for a sleeve, or type a dollar total when you have no file.
- **Targets that stay at 100%.** Sliders and number fields keep the three percentages summing to 100. Releasing a slider holds that sleeve in place, and the next edit is applied to the remaining sleeve.
- **Current vs target.** Donut charts for the mix you have and the mix you want. Hover a slice to read its percentage.
- **Rebalancing actions.** Current value, target value, and the signed difference for each sleeve. The table appears after at least two CSVs are loaded and the portfolio total is above zero.
- **Saved in this browser.** Holdings, file names, manual totals, and the target mix persist in `localStorage`.
- **Sample market banner.** A scrolling strip for SPY, QQQ, AAPL, MSFT, GOOGL, AMZN, TSLA, and NVDA. Prices are computed in the page from fixed bases plus a small random move.

## Screenshot

![Portfolio Rebalancer with fictional sample holdings, a 60/20/20 target, rebalancing actions, and current versus target charts](docs/portfolio-overview.png)

The holdings in the screenshot are fictional CSVs used to exercise the UI. Those files are not in the repository. The banner prices are generated locally.

## Tech stack

| Piece | Choice |
| --- | --- |
| UI | React 19, TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS, loaded from the CDN in `index.html` |
| Icons | Google Material Icons |
| Charts | Custom SVG donut charts in `components/AllocationChart.tsx` |
| Hosting | GitHub Actions (`.github/workflows/deploy.yml`) builds the app and deploys `dist/` to GitHub Pages on every push to `main` |

## Architecture

The app is client-side only. `App.tsx` owns the state.

- `hooks/usePersistentState.ts` syncs that state to `localStorage`.
- `components/PortfolioInput.tsx` reads each CSV in the browser and maps rows onto holdings: `name`, `symbol`, `quantity`, `price`, `averageCost`, `totalReturn`, and `equity`.
- A sleeve's value is the sum of `equity` when a file is loaded. With no rows for that sleeve, the typed dollar amount is used instead.
- Current allocation is each sleeve's share of the total, rounded to a percent.
- Target dollars are the portfolio total times the target percent. The difference column is target minus current.
- `components/GoalSetter.tsx` redistributes the other sleeves so the targets still add to 100, and keeps the last sleeve you released fixed.
- `components/StockMarketBanner.tsx` draws the ticker from those locally generated prices.

## Run locally

The GitHub Actions workflow uses Node.js 20.

```bash
npm install
npm run dev
```

Open [http://localhost:3000/Portfolio-Balancer/](http://localhost:3000/Portfolio-Balancer/). Vite is configured with `base: '/Portfolio-Balancer/'`, so that is the dev URL.

To serve the production build:

```bash
npm run build
npm run preview
```

`npm run preview` serves the built app at [http://localhost:4173/Portfolio-Balancer/](http://localhost:4173/Portfolio-Balancer/).

## CSV columns

Headers are matched without regard to case. A file needs `name`, `symbol`, `price`, `equity`, and either `shares` or `quantity`. Optional columns are `averagecost` (also accepted as `averageco`) and `totalreturn`.

```csv
name,symbol,quantity,price,equity
Vanguard Total Stock Market,VTI,80,250.00,20000.00
```

A typed dollar amount still feeds the charts and the portfolio total. Only uploaded files count toward the two-file minimum for the rebalancing table.

## Live demo

[https://jasperpell.github.io/Portfolio-Balancer/](https://jasperpell.github.io/Portfolio-Balancer/)

The Pages workflow publishes this project site. The Vite `base` path matches that URL.

## License

This project is licensed under the [MIT License](LICENSE).
