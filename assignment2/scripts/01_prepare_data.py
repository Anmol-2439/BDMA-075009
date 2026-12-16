#!/usr/bin/env python3
"""Prepare UCI Online Retail.xlsx for MongoDB; never overwrite the raw workbook."""
from pathlib import Path
import hashlib
import json
import math
import pandas as pd
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw" / "Online Retail.xlsx"
OUT = ROOT / "data" / "processed"
OUT.mkdir(parents=True, exist_ok=True)
JSONL = OUT / "online_retail_clean.jsonl"
REPORT = OUT / "quality_report.json"
COLS = ["InvoiceNo", "StockCode", "Description", "Quantity",
        "InvoiceDate", "UnitPrice", "CustomerID", "Country"]

def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()

def clean_text(value):
    if pd.isna(value):
        return None
    value = str(value).strip()
    return value or None

def json_safe(value):
    """Convert pandas/NumPy scalars to strict JSON-safe Python values."""
    if value is None or value is pd.NA or value is pd.NaT:
        return None
    if isinstance(value, np.integer):
        return int(value)
    if isinstance(value, (np.floating, float)):
        number = float(value)
        return number if math.isfinite(number) else None
    if isinstance(value, np.bool_):
        return bool(value)
    try:
        missing = pd.isna(value)
        if isinstance(missing, (bool, np.bool_)) and missing:
            return None
    except (TypeError, ValueError):
        pass
    return value

def main():
    if not RAW.exists():
        raise SystemExit(f"Missing {RAW}. Run scripts/00_download_dataset.py first.")

    raw = pd.read_excel(RAW, engine="openpyxl")
    missing_columns = [column for column in COLS if column not in raw.columns]
    if missing_columns:
        raise SystemExit(f"Unexpected workbook schema; missing columns: {missing_columns}")

    raw_rows = len(raw)
    frame = raw[COLS].copy()
    frame.insert(0, "sourceRow", range(1, raw_rows + 1))

    duplicate_mask = frame[COLS].duplicated(keep="first")
    duplicate_count = int(duplicate_mask.sum())
    frame = frame.loc[~duplicate_mask].copy()

    frame["invoiceNo"] = frame["InvoiceNo"].map(clean_text)
    frame["stockCode"] = frame["StockCode"].map(clean_text)
    frame["description"] = frame["Description"].map(clean_text)
    frame["country"] = frame["Country"].map(clean_text).fillna("UNKNOWN")
    frame["customerId"] = frame["CustomerID"].map(clean_text)

    quantity = pd.to_numeric(frame["Quantity"], errors="coerce")
    unit_price = pd.to_numeric(frame["UnitPrice"], errors="coerce")
    invoice_date = pd.to_datetime(frame["InvoiceDate"], errors="coerce", dayfirst=True)

    missing_invoice = frame["invoiceNo"].isna()
    missing_stock = frame["stockCode"].isna()
    bad_quantity = quantity.isna() | ~np.isfinite(quantity)
    bad_price = unit_price.isna() | ~np.isfinite(unit_price) | (unit_price < 0)
    bad_date = invoice_date.isna()

    invalid_mask = missing_invoice | missing_stock | bad_quantity | bad_price | bad_date
    invalid_union_count = int(invalid_mask.sum())
    fractional_mask = (~invalid_mask) & ((quantity % 1) != 0)
    fractional_count = int(fractional_mask.sum())
    keep_mask = ~(invalid_mask | fractional_mask)

    frame = frame.loc[keep_mask].copy()
    quantity = quantity.loc[keep_mask].astype("int64")
    unit_price = unit_price.loc[keep_mask].astype(float)
    invoice_date = invoice_date.loc[keep_mask]

    frame["quantity"] = quantity
    frame["unitPrice"] = unit_price
    frame["invoiceDate"] = invoice_date
    frame["isCancellation"] = (
        frame["invoiceNo"].str.upper().str.startswith("C") | (frame["quantity"] < 0)
    )
    frame["lineValue"] = frame["quantity"] * frame["unitPrice"]

    clean = pd.DataFrame({
        "sourceRow": frame["sourceRow"].astype(int),
        "invoiceNo": frame["invoiceNo"],
        "stockCode": frame["stockCode"],
        "description": frame["description"],
        "quantity": frame["quantity"].astype(int),
        "invoiceDate": frame["invoiceDate"].dt.strftime("%Y-%m-%dT%H:%M:%S"),
        "unitPrice": frame["unitPrice"].astype(float),
        "customerId": frame["customerId"],
        "country": frame["country"],
        "lineValue": frame["lineValue"].astype(float),
        "isCancellation": frame["isCancellation"].astype(bool),
    })

    # Extended JSON makes invoiceDate a BSON Date when imported by mongoimport.
    with JSONL.open("w", encoding="utf-8") as output:
        for record in clean.to_dict(orient="records"):
            # Final scalar-level conversion prevents pandas/NumPy NaN or infinity
            # from reaching the strict Extended JSON writer.
            record = {field: json_safe(value) for field, value in record.items()}
            record["invoiceDate"] = {"$date": record["invoiceDate"] + "Z"}
            output.write(json.dumps(record, ensure_ascii=False, allow_nan=False) + "\n")

    report = {
        "source": "Daqing Chen (2015), UCI Online Retail, DOI 10.24432/C5BW33",
        "licence": "CC BY 4.0",
        "source_file": RAW.name,
        "source_file_bytes": RAW.stat().st_size,
        "source_file_sha256": sha256(RAW),
        "raw_rows": raw_rows,
        "exact_duplicate_rows_removed": duplicate_count,
        "rows_missing_invoice": int(missing_invoice.sum()),
        "rows_missing_stock_code": int(missing_stock.sum()),
        "rows_invalid_quantity": int(bad_quantity.sum()),
        "rows_missing_or_invalid_or_negative_unit_price": int(bad_price.sum()),
        "rows_invalid_date": int(bad_date.sum()),
        "invalid_rows_removed_union": invalid_union_count,
        "fractional_quantity_rows_removed": fractional_count,
        "clean_rows": len(clean),
        "missing_descriptions_retained": int(clean["description"].isna().sum()),
        "missing_customer_ids_retained": int(clean["customerId"].isna().sum()),
        "unknown_country_rows_retained": int((clean["country"] == "UNKNOWN").sum()),
        "cancellation_or_return_flagged_lines": int(clean["isCancellation"].sum()),
        "positive_sales_lines": int((
            (clean["quantity"] > 0) &
            (clean["unitPrice"] > 0) &
            (~clean["isCancellation"]) &
            (clean["country"] != "UNKNOWN")
        ).sum()),
        "min_invoice_date": clean["invoiceDate"].min() if len(clean) else None,
        "max_invoice_date": clean["invoiceDate"].max() if len(clean) else None,
    }
    expected_clean = raw_rows - duplicate_count - invalid_union_count - fractional_count
    report["reconciliation"] = {
        "expected_clean_rows": expected_clean,
        "actual_clean_rows": len(clean),
        "balances": expected_clean == len(clean),
    }

    REPORT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    print(f"\nCreated: {JSONL}")
    print(f"Created: {REPORT}")

if __name__ == "__main__":
    main()
