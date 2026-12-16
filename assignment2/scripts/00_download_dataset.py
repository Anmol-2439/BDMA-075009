#!/usr/bin/env python3
"""Download the official UCI Online Retail archive and extract its workbook."""
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
DEST = RAW / "Online Retail.xlsx"
URL = "https://archive.ics.uci.edu/static/public/352/online+retail.zip"

RAW.mkdir(parents=True, exist_ok=True)
if DEST.exists():
    print(f"Dataset already exists: {DEST}")
else:
    print("Downloading the UCI Online Retail archive...")
    with urlopen(URL, timeout=180) as response:
        payload = response.read()
    with ZipFile(BytesIO(payload)) as archive:
        candidates = [name for name in archive.namelist() if name.lower().endswith(".xlsx")]
        if not candidates:
            raise SystemExit("No Excel workbook was found in the UCI archive.")
        DEST.write_bytes(archive.read(candidates[0]))
    print(f"Extracted {DEST} ({DEST.stat().st_size:,} bytes)")
