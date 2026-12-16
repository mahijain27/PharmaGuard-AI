"""
Route: /api/predict/batch — Random Forest batch classification
FIX Bug 1: ROOT corrected to 3 dirname levels (not 4)
FIX Bug 6: no os.chdir() — absolute paths used in feature_engineering
FIX Bug 7: removed unused StreamingResponse import
"""

import os
import sys
import io
import csv
from fastapi import APIRouter, HTTPException, UploadFile, File

# FIX Bug 1: batch.py is at backend/api/routes/batch.py
# dirname x1 = backend/api/routes
# dirname x2 = backend/api
# dirname x3 = backend  <-- ROOT (correct, was 4 before)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from api.schemas.models import (
    BatchRequest,
    BatchResponse,
    EngineeredBatchFeatures,
    BulkResponse,
    BulkRowResult,
)
from api.utils.loader import ModelStore

router = APIRouter()


def _run_batch_prediction(data: dict) -> dict:
    """Shared logic: transform raw dict → prediction dict. No os.chdir needed."""
    if ModelStore.rf_model is None:
        raise HTTPException(
            status_code=503,
            detail="Random Forest model not loaded. Run train.py first.",
        )

    prep = ModelStore.prep
    X_scaled, engineered = prep.transform_single_batch(data)
    result = ModelStore.rf_model.predict_single(X_scaled)
    result["engineered_features"] = engineered
    return result


@router.post(
    "/predict/batch",
    response_model=BatchResponse,
    summary="Classify a drug batch as Genuine or Counterfeit",
    tags=["Predictions"],
)
def predict_batch(request: BatchRequest):
    """
    Submit supply chain metadata for a single drug batch.
    Returns: prediction (0=Genuine, 1=Counterfeit), confidence score, risk level,
    and all engineered feature values computed internally.
    """
    try:
        result = _run_batch_prediction(request.model_dump())
        return BatchResponse(
            prediction=result["prediction"],
            label=result["label"],
            confidence=result["confidence"],
            risk_level=result["risk_level"],
            engineered_features=EngineeredBatchFeatures(
                **result["engineered_features"]
            ),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="Prediction failed") from e


@router.post(
    "/predict/batch/bulk",
    response_model=BulkResponse,
    summary="Bulk classify drug batches from a CSV file",
    tags=["Predictions"],
)
def predict_batch_bulk(file: UploadFile = File(...)):
    """
    Upload a CSV file with one batch record per row.
    Column headers must match the single-batch endpoint field names.
    Returns predictions for every row, plus an error message for any rows that fail.
    """
    from pydantic import ValidationError

    if ModelStore.rf_model is None:
        raise HTTPException(503, "Batch model unavailable")
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(400, "Only .csv files are accepted.")
    content = file.file.read(5 * 1024 * 1024 + 1)
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(413, "Maximum CSV size is 5 MiB")
    results, valid, indices = [], [], []
    try:
        reader = csv.DictReader(io.StringIO(content.decode("utf-8-sig")), strict=True)
        headers = reader.fieldnames or []
        if len(headers) != len(set(headers)) or set(BatchRequest.model_fields) - set(
            headers
        ):
            raise HTTPException(400, "Missing or duplicate CSV columns")
        for index, row in enumerate(reader):
            if index >= 10000:
                raise HTTPException(413, "Maximum 10000 rows")
            try:
                record = BatchRequest.model_validate(row)
            except ValidationError as exc:
                issue = exc.errors()[0]
                results.append(
                    BulkRowResult(
                        row_index=index + 1,
                        prediction=-1,
                        label="ERROR",
                        confidence=0,
                        risk_level="UNKNOWN",
                        error=f"{issue['loc'][0]}: {issue['msg']}",
                    )
                )
            else:
                indices.append(index)
                valid.append(record.model_dump())
                results.append(None)
    except (UnicodeError, csv.Error) as exc:
        raise HTTPException(400, "Expected a UTF-8 CSV file") from exc
    if not results:
        raise HTTPException(400, "No data rows")
    if valid:
        scaled, _ = ModelStore.prep.transform_batches(valid)
        probabilities = ModelStore.rf_model.model.predict_proba(scaled)
        for index, proba in zip(indices, probabilities):
            results[index] = BulkRowResult(
                row_index=index + 1, **ModelStore.rf_model.format_prediction(proba)
            )
    return BulkResponse(
        total_rows=len(results),
        processed=len(valid),
        errors=len(results) - len(valid),
        results=results,
    )


@router.get(
    "/features/batch",
    summary="List expected input fields for the batch endpoint",
    tags=["Metadata"],
)
def batch_features():
    return {
        "endpoint": "POST /api/predict/batch",
        "model": "Random Forest Classifier",
        "fields": [
            {
                "name": "supplier_id",
                "type": "integer",
                "range": "1-500",
                "note": "1-20 = known suppliers",
            },
            {
                "name": "temperature_log",
                "type": "float",
                "range": "-20 to 50",
                "note": "Cold chain: genuine ~5C",
            },
            {
                "name": "humidity_log",
                "type": "float",
                "range": "0-100",
                "note": "Genuine: 30-60%",
            },
            {"name": "shipment_duration_days", "type": "integer", "range": "1-180"},
            {"name": "barcode_checksum_valid", "type": "integer", "range": "0 or 1"},
            {"name": "packaging_seal_intact", "type": "integer", "range": "0 or 1"},
            {"name": "expiry_date_format_valid", "type": "integer", "range": "0 or 1"},
            {"name": "label_language_count", "type": "integer", "range": "1-10"},
            {"name": "distributor_verified", "type": "integer", "range": "0 or 1"},
            {
                "name": "price_deviation_pct",
                "type": "float",
                "range": "-100 to 100",
                "note": "Negative = cheaper than market",
            },
            {"name": "reorder_frequency", "type": "integer", "range": "1-200"},
            {"name": "lot_number_format_valid", "type": "integer", "range": "0 or 1"},
            {
                "name": "regulatory_approval_code",
                "type": "integer",
                "range": "1-9999",
                "note": "Code alone does not establish authenticity",
            },
        ],
    }
