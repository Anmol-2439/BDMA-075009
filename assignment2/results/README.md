# Assignment 2 — Execution Evidence

**Execution status: pending source dataset and MongoDB run.**

Chirag's public cleaned-data folder currently says that the `imdb_cleaned.json` export is pending and does not contain the dataset file. Obtain that exact export before running the queries.

After importing it into `IMDb_BDMA.imdb_cleaned`, execute:

```bash
mongosh "mongodb://localhost:27017/IMDb_BDMA" --file assignment2/scripts/01_business_analysis.js
```

Save genuine outputs here:

1. `dataset_profile.txt` — total, movie and TV-series document counts.
2. `business_problem_1_genres.txt` — complete genre aggregation output.
3. `business_problem_2_runtime.txt` — complete format/runtime aggregation output.
4. `compass_collection.png` — Compass view showing collection and document count.
5. `compass_aggregation.png` — screenshot of a completed aggregation in Compass.

Do not add invented output or screenshots. The report's clearly labelled reference figures are from the source project's saved analytical outputs; they are not evidence that this repository's script has been executed.
