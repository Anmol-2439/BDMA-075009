# Assignment 2 — Data Dictionary

The analysis uses the cleaned IMDb title collection supplied in the source repository. One document represents one rated movie or TV-series title.

| Field | Meaning | Use in Assignment 2 |
|---|---|---|
| `tconst` | Unique IMDb title identifier | Identifies a title |
| `titleType` | Content format, such as `movie` or `tvSeries` | Format comparison |
| `primaryTitle` | Main display title | Human-readable query output |
| `startYear` | Release/start year | Available for future cohort analysis |
| `runtimeMinutes` | Runtime in minutes, when available | Underlying runtime measure |
| `runtimeCategory` | Derived runtime band | Runtime comparison |
| `genres` | Array of genre labels | Genre portfolio analysis |
| `averageRating` | IMDb audience rating, on a 1–10 scale | Satisfaction proxy |
| `numVotes` | Number of IMDb votes | Engagement proxy |

## Derived measures

- **Average rating:** arithmetic mean of `averageRating` within a group.
- **Average votes:** arithmetic mean of `numVotes` within a group.
- **Vote-weighted rating:** sum of rating × vote count divided by total vote count. This gives more weight to titles with more votes.
- **High-rated share:** titles with rating of at least 8 divided by all titles in the group, multiplied by 100.
- **Runtime band:** the pre-derived `runtimeCategory` field. The source project documents categories including under 40, 40–89, 90–120, 121–180, 181–300, extended runtime and unknown.

Missing values are not imputed. The genre pipeline unwinds the genres array, meaning a title with multiple genres contributes once to each listed genre. Therefore, genre title counts should not be added together as if genres were mutually exclusive.
