import os
import json
from pathlib import Path
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    average_precision_score,
    brier_score_loss,
    f1_score,
    roc_auc_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.calibration import CalibratedClassifierCV
from sklearn.frozen import FrozenEstimator
import time

ROOT = os.path.dirname(os.path.abspath(__file__))


TRAINED_DIR = os.path.join(ROOT, "trained_models")


from data.generate_dataset import generate_supply_chain_data, generate_anomaly_data
from models.artifacts import BATCH_PIPELINE, TRANSACTION_PIPELINE, save_pipeline
from models.random_forest import RandomForestAuthenticator
from models.isolation_forest import DistributionAnomalyDetector
from models.cnn_model import generate_packaging_images, train_cnn, TF_AVAILABLE


def metrics(y, pred, scores):
    return dict(
        rows=len(y),
        confusion_matrix=confusion_matrix(y, pred).tolist(),
        classification=classification_report(
            y, pred, output_dict=True, zero_division=0
        ),
        roc_auc=roc_auc_score(y, scores),
        average_precision=average_precision_score(y, scores),
    )


def image_scores(model, seed):
    """Use new noise samples, with the same synthetic packaging templates."""
    from tempfile import TemporaryDirectory
    import numpy as np
    from PIL import Image

    with TemporaryDirectory() as directory:
        generate_packaging_images(n_per_class=50, save_dir=directory, seed=seed)
        images, labels = [], []
        for label, folder in enumerate(("genuine", "counterfeit")):
            for path in sorted((Path(directory) / folder).glob("*.png")):
                with Image.open(path) as image:
                    images.append(
                        np.asarray(image.convert("RGB"), dtype=np.float32) / 255
                    )
                labels.append(label)
        scores = 1 - model(np.stack(images), training=False).numpy().ravel()
        return scores.astype(float), labels


def evaluate_cnn(model):
    """Fit a sigmoid on a separate calibration split and retain both results."""
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler
    from models.calibration import digest, calibrated_score

    artifact = Path(TRAINED_DIR) / "cnn_model.keras"
    cal, targets = image_scores(model, 46)
    scale = StandardScaler().fit(cal[:, None])
    sigmoid = LogisticRegression().fit(scale.transform(cal[:, None]), targets)
    slope = sigmoid.coef_[0, 0] / scale.scale_[0]
    params = dict(
        sha256=digest(artifact),
        slope=slope,
        intercept=sigmoid.intercept_[0] - slope * scale.mean_[0],
    )
    artifact.with_suffix(".json").write_text(
        json.dumps(params, indent=2, allow_nan=False) + "\n"
    )
    raw, labels = image_scores(model, 47)
    result = dict(
        source="synthetic templates",
        calibration_seed=46,
        calibration_rows=len(cal),
        test_seed=47,
    )
    for key, scores in [
        ("uncalibrated", raw),
        ("calibrated", calibrated_score(raw, params)),
    ]:
        result[key] = dict(
            brier=brier_score_loss(labels, scores),
            **metrics(labels, (scores >= 0.5).astype(int), scores),
        )
    Path("evaluation").mkdir(exist_ok=True)
    Path("evaluation/cnn.json").write_text(
        json.dumps(result, indent=2, allow_nan=False) + "\n"
    )
    return result


def run_pipeline(run_cnn=True, cnn_epochs=15):
    os.chdir(ROOT)
    os.makedirs(TRAINED_DIR, exist_ok=True)
    print("\n" + "=" * 60)
    print("  Pharma Authenticity — Model Training")
    print("=" * 60)
    t0 = time.time()

    # ── Step 1: Datasets ─────────────────────────────────────────
    print("\n[1/4] Generating datasets...")
    supply_df = generate_supply_chain_data(n_samples=2000)
    anomaly_df = generate_anomaly_data(n_samples=1500)

    # ── Step 2: Preprocessing ────────────────────────────────────
    print("\n[2/4] Preprocessing (classification pipeline)...")
    from preprocessing.feature_engineering import PharmaPreprocessor

    prep_class = (
        PharmaPreprocessor()
    )  # owns imputer_classification + scaler_classification
    X_train, X_test, y_train, y_test, features = prep_class.preprocess_supply_chain(
        supply_df
    )

    print("\n[2b/4] Preprocessing (anomaly pipeline)...")
    prep_anom = PharmaPreprocessor()  # owns imputer_anomaly + scaler_anomaly
    X_anom, X_holdout, anom_labels, _ = prep_anom.preprocess_anomaly(anomaly_df)

    print("\n[3/4] Training Random Forest...")
    rf = RandomForestAuthenticator()
    fit, cal, target, cal_target = train_test_split(
        X_train, y_train, stratify=y_train, test_size=0.2, random_state=42
    )
    pipeline = Pipeline(
        [
            ("imputer", prep_class.imputer_class),
            ("scaler", prep_class.scaler),
            ("forest", rf.model),
        ]
    )
    search = GridSearchCV(
        pipeline,
        {"forest__max_depth": [8, 12], "forest__min_samples_leaf": [2, 6]},
        scoring="average_precision",
        cv=StratifiedKFold(5, shuffle=True, random_state=42),
    )
    search.fit(fit, target)
    best = search.best_estimator_
    prep_class.imputer_class, prep_class.scaler, forest = (
        best.steps[0][1],
        best.steps[1][1],
        best.steps[2][1],
    )
    rf.feature_names = features
    rf.model = CalibratedClassifierCV(FrozenEstimator(forest), method="sigmoid")
    rf.model.fit(best[:-1].transform(cal), cal_target)
    X_test = best[:-1].transform(X_test)
    y_pred_rf, y_proba_rf, acc_rf, auc_rf = rf.evaluate(X_test, y_test)
    save_pipeline(
        Path(TRAINED_DIR) / BATCH_PIPELINE,
        model=rf.model,
        imputer=prep_class.imputer_class,
        scaler=prep_class.scaler,
    )

    # ── Step 4: Isolation Forest ──────────────────────────────────
    print("\n[4/4] Training Isolation Forest...")
    candidates = {}
    for fraction in [0.03, 0.06, 0.09]:
        candidate = DistributionAnomalyDetector(contamination=fraction).fit(X_anom)
        score = f1_score(prep_anom.val_labels, candidate.predict(prep_anom.validation))
        candidates[fraction] = (score, candidate)
    _, detector = max(candidates.values(), key=lambda item: item[0])
    preds_iso, scores_iso, auc_iso = detector.evaluate(X_holdout, anom_labels)
    save_pipeline(
        Path(TRAINED_DIR) / TRANSACTION_PIPELINE,
        model=detector.model,
        imputer=prep_anom.imputer_anom,
        scaler=prep_anom.minmax_scaler,
    )

    report = dict(
        source="synthetic",
        split_seed=42,
        random_forest=dict(
            fit=len(fit),
            calibration=len(cal),
            parameters=search.best_params_,
            cv_average_precision=search.best_score_,
            brier=brier_score_loss(y_test, y_proba_rf),
            **metrics(y_test, y_pred_rf, y_proba_rf),
        ),
        isolation_forest=dict(
            fit=len(X_anom),
            validation=len(prep_anom.validation),
            validation_f1={str(k): v[0] for k, v in candidates.items()},
            contamination=detector.contamination,
            **metrics(anom_labels, preds_iso, -scores_iso),
        ),
    )
    Path("evaluation").mkdir(exist_ok=True)
    Path("evaluation/report.json").write_text(
        json.dumps(report, indent=2, allow_nan=False) + "\n"
    )
    rf.plot_results(X_test, y_test, y_pred_rf, y_proba_rf)
    detector.plot_results(X_holdout, anom_labels, preds_iso, scores_iso)

    # ── Optional: CNN ─────────────────────────────────────────────
    if run_cnn and TF_AVAILABLE:
        print("\n[+] TensorFlow detected — Training CNN...")
        data_dir = generate_packaging_images(n_per_class=300)
        cnn_model, _ = train_cnn(
            data_dir=data_dir,
            epochs=cnn_epochs,
            save_path=os.path.join(TRAINED_DIR, "cnn_model.keras"),
        )
        evaluate_cnn(cnn_model)
    elif run_cnn:
        print("\n[!] TensorFlow not installed — skipping CNN training.")
        print("    Install with: pip install tensorflow")

    elapsed = time.time() - t0
    print("\n" + "=" * 60)
    print(f"  Training complete in {elapsed:.1f}s")
    print(f"  Random Forest    — Accuracy: {acc_rf:.4f}, AUC: {auc_rf:.4f}")
    print(f"  Isolation Forest — AUC: {auc_iso:.4f}")
    print(f"  All artifacts saved to: {TRAINED_DIR}/")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    run_pipeline()
