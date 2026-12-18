# PharmaGuard AI improvement report

The work starts from the animated frontend revision `a80ba50`, which includes the default branch through `71b47ae`. The medicine scene and its animation keyframes are unchanged. Public routes and response fields remain available. Validation is stricter, and scores and risk labels can change for the same input.

## Phase 1 · Correctness

The original preprocessors fitted medians and scales before splitting. Both now fit on development data only. Isolation Forest evaluation uses separate records and negates decision values for ranking. Both CLI entry points use one pipeline, removing the missing evaluator dependency. The API requires both forest pipelines for healthy status and reports CNN availability independently.

Keras assigns index 1 to genuine packaging. Training now explicitly records the folder order in code, while the API converts to counterfeit risk. Risk uses counterfeit likelihood, independent of which class won. Isolation Forest computes its decision once.

The first corrected training run fitted 1,600 batch rows and 1,280 transaction rows. CLI training, row-count checks, degraded health, risk boundaries and mocked image predictions passed. Both forests still produced ROC-AUC 1.0 on the original simulation. Approval codes, distributor verification and implausibly uniform anomaly patterns made this simulation too easy.

## Phase 2 · Data and evaluation

The new generators use local seeds, overlapping feature distributions, label-neutral IDs and plausible ranges. All 2,000 batch rows and 1,600 transactions passed request validation. Neither table had duplicate input vectors. The generators represent assumptions about supply chains without any measured real-world prevalence. Changing the generators prevents a direct before-and-after accuracy comparison.

Five-fold classifier selection maximized development average precision at depth 12 and minimum leaf size 6. Sigmoid calibration used a separate 320 records. Isolation Forest selected 9% contamination by validation F1. Repeated runs reproduced the [forest report](backend/backend/holdout.json) exactly. See the [methods](backend/backend/README.md) for splits and scoring.

| Held-out result | Batch | Transaction |
|---|---:|---:|
| Records | 400 | 320 |
| True positives | 18 | 19 |
| False positives | 5 | 10 |
| False negatives | 42 | 1 |
| True negatives | 335 | 290 |
| Accuracy | 88.25% | 96.56% |
| Positive precision | 78.26% | 65.52% |
| Positive recall | 30.00% | 95.00% |
| ROC-AUC | 0.8395 | 0.9930 |
| Average precision | 0.5660 | 0.9336 |

The classifier Brier score was 0.0954. Its high miss rate rules out relying on a genuine prediction. Only 20 positive transactions contributed to anomaly recall.

## Phase 3 · Inference and interface

Training and serving share feature calculations and column order. Cost per unit divides by quantity with a floor of one. Startup caches preprocessors. The bulk endpoint checks CSV structure and validates rows through the same schema as individual requests. Valid rows share one inference call. Upload limits, invalid image handling and generic server errors reduce memory pressure and avoid exposing internal exceptions. Narrow layouts stack controls and preserve keyboard focus indicators.

The FastAPI client exercised single, bulk, transaction, unavailable model and invalid upload paths. A patched joblib loader rejected any disk reload during inference. In three local 100-row CSV requests per revision using the repeated example batch, median time fell from 5.46 seconds on the visual refresh branch to 0.059 seconds. Each request processed 100 rows. These end-to-end timings include different trained artifacts and exclude startup. They do not measure production throughput or concurrent traffic.

Frontend lint and production builds passed. Headless Chromium checked all four pages at widths 320, 390, 768 and 1280 pixels with simulated health responses. None showed horizontal overflow and the medicine scene was present on the home page. This was a layout check, without manual visual approval.

## Phase 4 · Verification and delivery

The default Python suite passed six tests and skipped one optional TensorFlow integration. With TensorFlow CPU installed, all seven passed. An isolated one-epoch pipeline smoke test generated 600 training and validation images, trained the existing CNN architecture and wrote evaluation reports. Its temporary weights were discarded. Starlette warned about future changes to its HTTP test client, and the frontend build warned about browser data age.

Real CNN testing uncovered a problem missed by mocked class mapping. The shipped model ranked the two templates correctly but called every image genuine in the [baseline](backend/backend/cnn_baseline.json). A sigmoid fitted to a separate sample is stored with the weight checksum. The [fresh paired evaluation](backend/backend/cnn_holdout.json) retains both raw and calibrated results at the original 0.5 threshold. On those 100 synthetic images, accuracy was 50% raw and 100% calibrated. Both ROC-AUC values were 1.0. The two templates differ dramatically, so these results provide no evidence of performance on real packaging. The API requires matching calibration metadata when present.

The non-root Docker image was built with a temporary CA bundle for the workspace proxy. The live container returned healthy status with the two forest pipelines ready, and both batch and transaction POST requests returned HTTP 200. The default image excludes TensorFlow.

GitHub Actions checks both shipped and regenerated forests, frontend lint and build, Docker readiness and evaluation artifact upload. Manual runs and version tags include TensorFlow checks. Version tags package release files. Workflow syntax passed actionlint. No production target or credentials were configured.

## Remaining validation

Independent, professionally labeled data is essential before deployment decisions. Evaluate suppliers, lots, packaging designs and time periods absent from training. Validate prevalence, calibration and risk thresholds against the cost of missed counterfeits and false alarms. Keep the test data isolated from further model selection. All results here are synthetic and unsuitable for medicine safety decisions.
