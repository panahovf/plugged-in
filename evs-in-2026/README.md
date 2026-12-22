# EVs in 2026: 6 trends that defined the year

A year-end article on electric vehicles, with the data and the code behind its six charts: the EV share of car sales around the
world, China's car exports, fuel prices, Canada's subsidies, the price gap between EVs and gas cars, and Canada's sales targets.

Published at [panahovf.github.io/plugged-in/evs-in-2026](https://panahovf.github.io/plugged-in/evs-in-2026/). It is part of
[Plugged In](https://panahovf.github.io/plugged-in/), a page on EV adoption in Canada that is updated with every release. This article
is not updated: it shows the data as they stood in December 2026.

"EVs" are battery electric cars and plug-in hybrids together, unless the text says otherwise.

## What's here

- `data/`: five notebooks, one per step (below), with their results.
  - `store/`: the tables steps 1 to 4 download, tidied. They are the record of what the article used.
  - `manual/`: figures copied by hand from publications and websites. Every row has its source, a link and the date it was read.
- `site/`: the article.
  - `index.html`: the text; `article.css`: the styles; `article.js`: draws the cover and the charts.
  - `data.js`: the numbers behind the charts. Written by step 5; don't edit it by hand.
  - `og.png`: the preview picture shown when the link is shared (made from `tools/og.html`, below).
- `requirements.txt`: the Python packages the notebooks need.

## Run it

With Python 3.9 and the versions pinned in `requirements.txt` (`pip install -r requirements.txt`), from `data/`:

```bash
jupyter nbconvert --to notebook --execute 01_fetch_ev_sales.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 02_fetch_exports.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 03_fetch_fuel.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 04_fetch_subsidies.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 05_build_charts.ipynb --output-dir /tmp/runs
```

| Notebook | What it does | Writes |
|---|---|---|
| `01_fetch_ev_sales` | Downloads new vehicle sales, all and EVs: Canada from Statistics Canada, other countries from Ember | `store/canada_ev_sales.csv`, `store/world_ev_sales.csv` |
| `02_fetch_exports` | Counts the cars, and the EVs among them, that each country exports, and where China's go, from UN Comtrade (about three minutes) | `store/car_exports.csv`, `store/china_car_exports_by_destination.csv` |
| `03_fetch_fuel` | Downloads fuel price indexes for seven countries and pump prices for five | `store/fuel_price_index.csv`, `store/pump_prices.csv` |
| `04_fetch_subsidies` | Counts the claims made under Canada's two federal EV subsidies, by month, province and type of car | `store/federal_claims.csv` |
| `05_build_charts` | Works out the numbers for the six charts, and stops if they look wrong | `site/data.js` |

No key or account is needed. Steps 1 to 4 keep the saved tables: run again, they only report what the publishers have changed since. To
replace the tables with today's data, set `UPDATE = True` at the top of a notebook. Step 5 needs no internet.

To read the article, open `site/index.html` in a browser. It needs the internet for its fonts and part of its styling, and the link to
Plugged In at the top works only online.

## Preview picture

`tools/og.html` draws it from `site/data.js`. After changing it, render it again and raise the `?v=` number of `og:image` in
`site/index.html`, so that sites fetch the new picture. From this folder:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$PWD/site/og.png" "file://$PWD/tools/og.html"
```

## Sources

How each number is defined is explained at the end of the article ("How the numbers are made") and in the notebooks.

| Used for | Source |
|---|---|
| EV sales in Canada | Statistics Canada, tables 20-10-0085 (sales) and 20-10-0025 (registrations) |
| EV sales elsewhere | [Ember, Monthly EV Sales Data](https://ember-energy.org/data/monthly-ev-sales-data) |
| Car exports | UN Comtrade |
| Fuel price indexes | U.S. Bureau of Labor Statistics; Statistics Canada, table 18-10-0004; OECD |
| Pump prices | U.S. Energy Information Administration, through FRED; Statistics Canada, table 18-10-0001; European Commission, Weekly Oil Bulletin |
| Federal subsidy claims | Transport Canada, claims under the Incentives for Zero-Emission Vehicles program and the Electric Vehicle Affordability Program |
| Provincial rebates (`quebec_rebates`, `bc_rebates`) | Government of Quebec; Government of British Columbia and BC Hydro |
| Car prices (`car_prices`, `us_ev_prices`) | China Passenger Car Association; CAR Institute; Cox Automotive; for Canada, Statistics Canada, table 20-10-0085 |
| Exchange rates (`exchange_rates`) | Bank of Canada |
| Sales targets (`ev_targets`) | Government of Canada |
| Figures quoted in the text (`google_searches`, `text_figures`) | Google Trends; the publications named in each row |

## Licences

Open licences and public-domain data:

- Statistics Canada: [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence).
- Transport Canada's subsidy claims: Open Government Licence – Canada.
- Ember: [CC BY 4.0](https://ember-energy.org/creative-commons/). The article turns its data into three-month shares.
- European Commission: [CC BY 4.0](https://commission.europa.eu/legal-notice_en). Weekly prices are averaged by month.
- U.S. Bureau of Labor Statistics and U.S. Energy Information Administration: public domain.

Reused with credit, under the publisher's own terms:

- [UN Comtrade](https://uncomtrade.org/docs/re-dissemination-of-data/): the tables here are totals added up from its records, not the records themselves.
- [OECD](https://www.oecd.org/en/about/terms-conditions.html).
- [Bank of Canada](https://www.bankofcanada.ca/terms/): its exchange rates are averaged over the period.
- [Google Trends](https://support.google.com/trends/answer/4365538): weekly values are averaged by month.

The other figures in `data/manual/` are quoted from the publications named in each row. They are not under an open licence, and
the rights to those publications stay with their publishers.
