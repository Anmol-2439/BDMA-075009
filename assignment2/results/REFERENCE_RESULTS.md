# Assignment 2 — IMDb Business Analysis

**Student:** Anmol | **Roll number:** 075009

This assignment analyses IMDb movie and TV-series metadata using MongoDB aggregation pipelines. The source is IMDb's non-commercial `title.basics` and `title.ratings` datasets, joined on `tconst`, as documented by [Chirag Chalisgaonkar's IMDb project](https://github.com/chalischirag/project). The upstream project describes a matched sample of 100,000 rated titles: 75,257 movies and 24,743 TV series. The source snapshot date is not documented.

## Business problem 1 — Genre portfolio planning

**Stakeholder:** Head of Content Acquisition / Portfolio Strategy. **Decision:** which genres merit continued investment, selective acquisition pilots or discovery campaigns?

The upstream output reports Drama as the largest genre group (40,749 titles). Biography (2,680 titles; mean rating 6.92; mean votes 6,596), History (2,853; 6.90; 3,016), Sport (1,483; 6.78; 3,609) and Animation (3,846; 6.69; 5,279) meet the exploratory screen of 500–10,000 titles, average rating at least 6.5 and mean votes at least 3,000. Documentary has the highest unweighted mean rating in the reported genre output (7.19 across 15,144 titles) but only 328 mean votes, so it is a discovery hypothesis rather than an automatic acquisition winner.

**Recommendation:** maintain core genre coverage, test limited acquisitions in the four flagged genres, and test curated Documentary discovery campaigns. Track actual starts, completion, repeat viewing, retention and cost before scaling.

## Business problem 2 — Format and runtime planning

**Stakeholder:** Content Production / Commissioning Head. **Decision:** which format/runtime combinations should be tested in commissioning and production pilots?

| Format | Runtime band | Titles | Mean rating | Mean votes | High-rated share |
|---|---|---:|---:|---:|---:|
| Movie | 121–180 minutes | 6,940 | 6.51 | 14,665 | 11.51% |
| TV series | 40–89 minutes | 5,471 | 6.78 | 4,211 | 16.29% |

The upstream format-level output reports 75,257 movies (mean rating 6.14; mean votes 3,630; high-rated share 8.58%) and 24,743 series (6.77; 1,575; 20.18%). These figures are descriptive comparisons, not evidence that format or runtime causes performance.

**Recommendation:** use the runtime bands as hypotheses for genre-specific pilots, not fixed production rules. Evaluate actual completion, abandonment, retention and production cost.

## Data-quality and scope notes

The upstream project reports 100,000 titles, 100,000 unique `tconst` identifiers, no duplicate IDs under its tested rule, 18,133 missing runtimes, 3,410 missing genres and 14 missing start years. Its cleaning workflow retains missing values rather than imputing them and retains long runtimes for review. The assignment script repeats core checks against the imported collection.

## Output provenance — read before submission

The figures above and the JSON files in this folder are copied/derived from the upstream project's published files under `08_Dashboard/Collection_Outputs/`. They are **reference results**, not proof of a fresh execution from this individual assignment repository. Run `assignment2/scripts/01_business_analysis.js` on the imported collection and save your own output as `execution_output.txt`.

The source repository's `01_Data/Cleaned_Data/README.md` currently says “Dataset file upload pending” even though a ZIP archive is present. Inspect the archive after downloading. If it does not contain the cleaned JSON export, request the export from the source repository owner. Do not claim the data was imported or the queries executed until verified.

IMDb's non-commercial datasets are subject to the current terms and the notice/licence supplied with the files. Use only for permitted non-commercial academic analysis, retain required IMDb attribution, and do not redistribute the source data.
