# Original synthetic datasets
All data is generated locally by generate.py using fixed random seed 42. No real customers, personal data, scraped content or external dataset licensing dependencies. These data represent fictional classroom examples, not evidence of real business outcomes. Re-running the generator under a different library version may produce different bytes; supplied CSV files are the canonical fixtures.

| File | Rows | Columns / target | Use |
|---|---:|---|---|
| regression.csv | 240 | x, z, target (continuous) | Regression, gradients, polynomial, regularization |
| classification.csv | 360 | f1–f4, label (0/1) | Classifiers, trees, metrics, optimization, capstone |
| mixed.csv | 180 | amount, duration, category, label; missing values | Pandas, EDA, preprocessing, pipelines |
| clusters.csv | 180 | x, y, no labels | Clustering |
| correlated.csv | 180 | a, b, c | Covariance/PCA |
| anomalies.csv | 220 | a, b, is_anomaly (evaluation only) | Anomaly detection |
| ratings.csv | 86 | fictional user, item, rating 1–5 | Recommendation |
| series.csv | 120 | ordered period, value | Forecasting |
| trials.csv | 100 | trial, success (0/1) | Bayesian inference |

Never fit transformations on held-out evaluation partitions. The notebook examples document the model objective and limitations. Do not deploy these toy models as real consequential decision systems.
