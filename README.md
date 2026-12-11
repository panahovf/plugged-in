# Plugged In

EV adoption in Canada, in context: how many EVs are sold, where and how much they cost. From Statistics Canada's monthly
sales and quarterly registrations, other countries' official registration statistics, Transport Canada's federal subsidy
claims, and the provincial and federal subsidy programs.

Published at [panahovf.github.io/plugged-in](https://panahovf.github.io/plugged-in/), and one of the pages on [Monitor](https://panahovf.github.io/monitor/), part of
[Farhad Panahov's website](https://panahovf.github.io).

## What's here

- `series.csv`: every Statistics Canada series the page uses, one row each (id, topic, source, table, vector, name,
  units, frequency, seasonal adjustment).
- `data/`: the four notebooks, one per step (below). Downloads go to `data/store/`, which is not in the repository,
  except the small files the page is built from (`world.csv`, `oecd.csv`, `subsidies.csv`, `subsidy_budget.json`): they
  are kept so that a publisher that fails can fall back on its last good figures.
- `data/manual/incentives.csv`: provincial and federal purchase rebates, kept by hand: program, dates, largest amount
  for a battery EV and for a plug-in hybrid, whether checked against a source, a note, and the source.
- `site/`: the page.
  - `index.html`: the page; `assets/monitor.js` draws it from the data file and `assets/monitor.css` styles it.
  - `data/ev.json`: everything the page shows, its sentences included. Written by step 4; don't edit it by hand.
  - `tile.json`: the few numbers the EV tile on the Monitor front page shows. Written by step 4.
  - `og.png`: the preview picture shown when the link is shared (made from `tools/og.html`, see below).
- `tools/check_new_data.py`: asks Statistics Canada whether it has data the page doesn't have yet (below).
- `.github/workflows/publish.yml`: updates the data when there is new data and publishes the page (below).

## Run it

With Python 3.9 and the versions pinned in `requirements.txt` (`pip install -r requirements.txt`), from `data/`:

```bash
jupyter nbconvert --to notebook --execute 01_fetch_statcan.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 02_fetch_world.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 03_fetch_subsidies.ipynb --output-dir /tmp/runs
jupyter nbconvert --to notebook --execute 04_build_ev.ipynb --output-dir /tmp/runs
```

| Notebook | What it does | Writes |
|---|---|---|
| `01_fetch_statcan` | Downloads the full history of every series in `series.csv` from Statistics Canada's Web Data Service (no key needed, a few seconds) | `data/store/statcan.csv` |
| `02_fetch_world` | Downloads new car registrations, all and EVs, by month: the UK from the Department for Transport (table VEH1153), Germany from the Kraftfahrt-Bundesamt (FZ10), France from the SDES; the United States, China, South Korea, Mexico and Brazil for now from Ember's compilation; every OECD country from Ember, for Canada's rank | `data/store/world/` (the files as downloaded), `data/store/world.csv`, `data/store/oecd.csv` |
| `03_fetch_subsidies` | Downloads every federal EV subsidy claim (Electric Vehicle Affordability Program) from the Open Government Portal and counts them by month; reads the program's budget from its page | `data/store/subsidies/` (the file as downloaded), `data/store/subsidies.csv`, `data/store/subsidy_budget.json` |
| `04_build_ev` | Works out everything the page shows: the four numbers at the top, what the latest release changed, six charts in four sections, each with a reading written from the numbers by fixed rules. Checks first, and stops if the data look wrong | `site/data/ev.json`, `site/tile.json` |

To look at the page, serve `site/` (e.g. `python3 -m http.server` from `site/`) and open it in a browser. Its links back
to the Monitor front page (`/monitor/`) work only online.

## Updates and publishing

GitHub publishes the page (Settings → Pages → Source: GitHub Actions) with `.github/workflows/publish.yml`:

- Every weekday at 8:35 Toronto time (Statistics Canada publishes at 8:30), and again every hour until mid-afternoon, it
  first asks Statistics Canada whether it has data the page doesn't have yet: `tools/check_new_data.py` asks the Web Data
  Service for the newest data point of each series in `series.csv` (by vector, like step 1) and when it was released, and
  compares the newest of those times with `data_released` in `site/data/ev.json`. If Statistics Canada's is later, it runs
  the four steps, commits the new `site/data/ev.json` and `site/tile.json`, and publishes. Otherwise it stops there. If
  the check gets no proper answer, the run fails and GitHub emails the owner. If a step fails, nothing changes and the
  page keeps its last good data.
- Every Saturday it runs the four steps whatever the check says: this brings in the other countries' monthly figures and
  the federal subsidy claims, which come out on their own days.
- If an outside publisher fails (another country, Ember or Transport Canada: its site is down, refuses, or sends something
  that doesn't pass the checks), its figures stay as they were and the page is still updated with everything else. The
  run then fails at its last step, which names the publisher, so GitHub emails. A country whose latest month is more
  than eight months old is reported the same way. If Statistics Canada fails, or the page's own checks do, nothing
  changes.
- On every push to `main`, it publishes `site/` as it is in the repository.
- By hand: Actions tab → "Update and publish" → "Run workflow".

## Preview picture

`tools/og.html` draws it from the data. After changing it, render it again and raise the `?v=` number of `og:image` in
`site/index.html`, so LinkedIn fetches the new picture. From this folder:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=2 --window-size=1200,630 --virtual-time-budget=8000 --screenshot="$PWD/site/og.png" "file://$PWD/tools/og.html"
```

## When the data come out

- New motor vehicle sales (table 20-10-0085): monthly, about seven weeks after the month.
- New motor vehicle registrations (table 20-10-0025): quarterly, about ten weeks after the quarter.
- Germany (KBA) and France (SDES): early in the following month. United Kingdom (DfT): each quarter.
- Federal subsidy claims (Transport Canada): monthly, early in the following month.

## Sources and licences

Statistics Canada data are used under the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence).
United Kingdom: Department for Transport, Open Government Licence. Germany: Kraftfahrt-Bundesamt. France: SDES, Licence
Ouverte. United States, China, South Korea, Mexico and Brazil (for now), and the OECD rank: [Ember, Monthly EV Sales Data](https://ember-energy.org/data/monthly-ev-sales-data), CC BY 4.0.
Federal subsidy claims: Transport Canada, [Statistics on the Electric Vehicle Affordability Program](https://open.canada.ca/data/en/dataset/23344072-7118-4715-84a9-daf630ec76c8), Open Government Licence – Canada.
