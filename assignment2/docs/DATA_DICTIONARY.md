# Assignment 2 — Data Dictionary and Source Notes

## Dataset source
The working IMDb cleaned collection is referenced from [Chirag Chalisgaonkar's project repository](https://github.com/chalischirag/project), specifically the [cleaned collection ZIP](https://github.com/chalischirag/project/blob/main/01_Data/Cleaned_Data/IMDb_BDMA.imdb_cleaned.zip).

The upstream project documents a matched 100,000-title sample from IMDb's official non-commercial `title.basics` and `title.ratings` datasets, joined by `tconst`. The stated sample has 75,257 movies and 24,743 TV series and was selected with seed 42. The exact IMDb source snapshot date is not specified.

Official source and terms: https://developer.imdb.com/non-commercial-datasets/. IMDb's help guidance says the datasets are for personal and non-commercial use, subject to its terms, and requires the acknowledgement: “Information courtesy of IMDb (https://www.imdb.com). Used with permission.” The upstream project is a provenance reference, not a separate licence for the underlying IMDb data. Do not commit or redistribute the source JSON.

## Scope and limitations

The file contains a sampled 100,000 rated movie/TV-series titles, not the full IMDb catalogue. The extraction/snapshot date is not documented. `startYear` describes title release/start year; it is not a timestamp for when the record was observed. The sample's `startYear` values span 1894–2026. No time-trend claim is made.

## Fields

| Field | Type in cleaned dataset | Description |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier |
| `tconst` | String | Unique IMDb title identifier; logical business key |
| `titleType` | String | Title format, used here for movie and tvSeries |
| `primaryTitle` | String | Primary title name |
| `originalTitle` | String | Original title name |
| `isAdult` | Integer | Adult-content indicator (0/1) |
| `startYear` | Integer or null | Release/start year |
| `endYear` | Integer or null | End year where supplied |
| `runtimeMinutes` | Integer or null | Reported runtime in minutes |
| `genres` | Array of strings or null | One or more genre labels |
| `averageRating` | Double | IMDb rating on 1–10 scale |
| `numVotes` | Integer | Number of IMDb votes |
| `runtimeCategory` | String | Derived runtime grouping |

## Preparation and quality notes
The upstream project describes numeric type standardisation, genre conversion to an array, and runtime-band derivation. Missing values are retained as null/unknown rather than filled with invented values. Runtime bands: under 40, 40–89, 90–120, 121–180, 181–300, extended above 300, and Unknown.

IMDb votes are an engagement proxy, not actual viewership. Ratings and votes are observational. The upstream documentation says the sample snapshot date and eligible population count are not confirmed. Check IMDb's current terms before redistributing raw or derived records.

## Data validity and missing-value rules

| Field | Expected values / units | Missing-value handling |
|---|---|---|
| `tconst` | Non-empty IMDb title ID string; unique in the joined sample | Required; duplicate or absent IDs must be investigated |
| `titleType` | `movie` or `tvSeries` for this assignment | Required for the two analyses |
| `isAdult` | Integer 0 or 1 | Preserve source value; do not infer |
| `startYear` | Integer year when supplied | Null remains unknown |
| `runtimeMinutes` | Positive integer minutes when supplied | Null/absent is retained and grouped as Unknown |
| `genres` | Array of genre strings | Null/absent titles are excluded from genre analysis, not assigned a made-up genre |
| `averageRating` | Numeric value from 0 to 10 | Required for rating comparisons; invalid/out-of-range values are flagged |
| `numVotes` | Non-negative integer vote count | Required for engagement comparisons; no vote count is imputed |
| `runtimeCategory` | Derived string band | Missing value is treated as Unknown in the runtime analysis |

The script checks duplicate `tconst` values, missing identifiers, missing runtime/genre/year values, rating range, negative vote counts, unsupported title types, and BSON field types. It reports the results rather than silently deleting or imputing records.
