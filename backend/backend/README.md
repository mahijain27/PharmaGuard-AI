# PharmaGuard API and evaluation

Run commands from `backend/backend` using Python 3.12. See the [project guide](../../README.md) for frontend setup, field examples and Docker.

```sh
python -m pip install -r requirements.txt pytest httpx
python -m pytest -q
python main.py --no-cnn
python -m pytest -q
uvicorn api.app:app
```

## Reproducing the report

Training publishes two trusted joblib pipeline files in `trained_models/`. Each file contains one forest and its fitted imputer and scaler. The pipeline is published in one replacement so an interrupted write leaves the previous file available. Restart the API after training. Existing checkouts with individual forest and preprocessing files can update to the shipped pipelines or run `python main.py --no-cnn` to regenerate them. Never load untrusted pickle files. Inspect the generated CSVs, plots and `evaluation/report.json`. Compare it with [the committed reference](holdout.json) before updating any artifacts. The tests check input validity, split statistics, request behavior, risk ordering and class mapping. They impose no minimum accuracy.

The batch generator uses seed 42. Both classes can have intact packaging, known suppliers and the same range of approval codes. The transaction generator uses seed 43. Anomalies vary in volume, delays or returns. These are assumptions for a simulation. Class prevalence, cost per unit (invoice divided by quantity floored at one), trust weights and risk thresholds need external validation.

Both splits are stratified with random state 42. IDs and labels are excluded. The classifier reserves 400 test and 320 calibration records. On 1,280 development records, five-fold grid search fits imputation and scaling within each fold. It compares depths 8 and 12 and minimum leaf sizes 2 and 6 using average precision. The selected forest is frozen before sigmoid calibration. Brier score measures squared probability error. The anomaly detector fits on 1,024 records, selects contamination from 3%, 6% and 9% by F1 on 256 validation records and tests on 320 records. ROC-AUC and average precision use negated decision scores. Matrix rows represent true labels and columns represent predictions, both ordered 0 then 1.

## Interpreting API responses

Confidence refers to the predicted class. Batch and image risk uses counterfeit probability, with medium starting at 0.40 and high at 0.85. The CNN uses folder indices counterfeit 0 and genuine 1, inverted for the public API. When present, the hash-bound JSON sidecar calibrates its sigmoid output. Without a sidecar the API retains raw scoring for legacy weights. Install TensorFlow separately and run `python main.py --cnn-epochs 15` to regenerate it. CNN validation images receive rescaling only. Validation guides early stopping and does not establish independent performance.

Isolation Forest flags negative decision values as high risk. Values from zero up to 0.1 are medium and the rest low. The displayed anomaly score is a monotone sigmoid of the negative decision value. It measures severity, not probability.

These estimates describe one simulated split. Repeated suppliers and shared synthetic templates can inflate apparent performance. Use independently labeled batches and shipments grouped by supplier, lot and time, and separate packaging sources before evaluating any real-world use. Never use these results to decide whether medicine is safe.

### Optional CNN check

The [original score check](cnn_baseline.json) used seed 44. All 100 images were called genuine even though their ranking separated the two templates. The existing weights were retained. A one-dimensional sigmoid was fitted on 100 independently generated images (seed 46). The [paired report](cnn_holdout.json) gives raw and calibrated results at the unchanged 0.5 threshold on 100 further examples (seed 47). Accuracy changed from 50% to 100% on that set. Treat this as a template check only. New noise on two templates does not represent independent products, brands or camera conditions.

From this directory, reproduce calibration and the paired report with TensorFlow installed. This rewrites the calibration sidecar for the saved weights. Restart the API afterwards.

```sh
python -c 'from train import evaluate_cnn; from tensorflow.keras.models import load_model; evaluate_cnn(load_model("trained_models/cnn_model.keras", compile=False))'
```
