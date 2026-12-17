# Assignment 2 — Verified Dataset Profile and Results

**Input file:** `IMDb_BDMA.imdb_cleaned.json` uploaded for this assignment  
**Verification method:** direct inspection and independent aggregation of the uploaded JSON records
**File size:** 39,129,755 bytes
**SHA-256:** `bda444cd1cd2fe4fbc996d675759ec917e9ba895588093657bb0affa4cae5535`  
**Important:** these are verified calculations on the supplied dataset, not a captured MongoDB shell/Atlas execution. Run `scripts/01_business_analysis.js` in MongoDB and save its terminal output separately.

## 1. Dataset profile

| Check | Observed result |
|---|---:|
| Total documents | 100,000 |
| Movies | 75,257 |
| TV series | 24,743 |
| Unique `tconst` values | 100,000 |
| Duplicate `tconst` values | 0 |
| Missing `tconst` | 0 |
| Missing runtime | 18,133 |
| Missing genres | 3,410 |
| Missing start year | 14 |
| Missing end year | 87,537 |
| Ratings outside 0–10 | 0 |
| Negative vote counts | 0 |
| Non-array non-null genre values | 0 |
| Empty genre arrays | 0 |
| Non-positive runtime values | 0 |
| Invalid `isAdult` values (not 0 or 1) | 0 |
| Unsupported title types | 0 |

The dataset contains the documented 13 fields: `_id`, `tconst`, `titleType`, `primaryTitle`, `originalTitle`, `isAdult`, `startYear`, `endYear`, `runtimeMinutes`, `genres`, `averageRating`, `numVotes`, and `runtimeCategory`.

Missing `endYear` is expected for many titles and is not treated as a failed record. Missing runtime/year/genre values are retained rather than imputed.

## 2. BP01 — Genre portfolio planning

The calculation includes titles with a numeric rating from 0 to 10, positive vote counts and a non-empty genre array. Multi-genre titles contribute once to each of their genres.

| Genre | Titles | Average rating | Average votes | Total votes | Vote-weighted rating | Opportunity flag |
|---|---:|---:|---:|---:|---:|---|
| Biography | 2,680 | 6.92 | 6,596 | 17,675,944 | 7.38 | Yes |
| History | 2,853 | 6.90 | 3,016 | 8,605,630 | 7.24 | Yes |
| Sport | 1,483 | 6.78 | 3,609 | 5,351,783 | 7.09 | Yes |
| Animation | 3,846 | 6.69 | 5,279 | 20,303,298 | 7.50 | Yes |
| Documentary | 15,144 | 7.19 | 328 | 4,968,239 | 7.21 | No |
| Drama | 40,749 | 6.31 | 4,061 | 165,463,641 | 7.37 | No |

**Opportunity screen:** 500–10,000 titles, average rating >= 6.5 and average votes >= 3,000. It is an exploratory filter, not a statistical significance test.

## 3. BP02 — Format and runtime planning

The calculation includes movie and TV-series records with numeric ratings from 0 to 10 and non-negative vote counts. High-rated means IMDb rating >= 8.0.

| Format | Runtime band | Titles | Average rating | Average votes | High-rated titles | High-rated share |
|---|---|---:|---:|---:|---:|---:|
| Movie | 121–180 minutes | 6,940 | 6.51 | 14,665 | 799 | 11.51% |
| Movie | 90–120 minutes | 32,015 | 6.07 | 4,546 | 1,814 | 5.67% |
| TV series | 40–89 minutes | 5,471 | 6.78 | 4,211 | 891 | 16.29% |
| TV series | Under 40 minutes | 6,453 | 6.82 | 2,039 | 1,251 | 19.39% |

### Overall format reconciliation

| Format | Titles | Average rating | Average votes | High-rated titles | High-rated share |
|---|---:|---:|---:|---:|---:|
| Movie | 75,257 | 6.14 | 3,630 | 6,457 | 8.58% |
| TV series | 24,743 | 6.77 | 1,575 | 4,994 | 20.18% |

## 4. Interpretation

- Genre title counts overlap because a title can have more than one genre.
- Biography, History, Sport and Animation meet the exploratory opportunity screen. They are candidates for controlled acquisition/promotion tests, not guaranteed commercial winners.
- Documentary has a high unweighted average rating but comparatively low mean votes. It may warrant discovery/curation tests rather than automatic content investment.
- TV series have a higher overall mean rating and high-rated share in this sample, while movies have higher average votes. This is descriptive, not causal.
- Runtime bands should be used as hypotheses. Sample sizes vary substantially between bands, and missing runtime is material.

## 5. Reconciliation instructions

After importing the JSON into `IMDb_BDMA.imdb_cleaned`, run:

```bash
mongosh "$MONGODB_URI/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

Compare the MongoDB output with the tables above. Small differences may arise from rounding; material differences should be investigated before submission. Save the actual MongoDB terminal output as `execution_output.txt` and add screenshots of the import, validation and both business-problem outputs.

**Provenance and attribution:** IMDb non-commercial datasets, as described in [IMDb's dataset documentation](https://developer.imdb.com/non-commercial-datasets/) and the upstream [IMDb project repository](https://github.com/chalischirag/project). Required acknowledgement: “Information courtesy of IMDb (https://www.imdb.com). Used with permission.” The file is not redistributed in this repository. The uploaded JSON was the input to the independent calculations above. The original source snapshot date is not documented.
