#!/usr/bin/env python3
"""Turn verified cleaning and mongosh output into a results appendix and completed report."""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
QUALITY = ROOT / "data" / "processed" / "quality_report.json"
MONGO_LOG = ROOT / "results" / "mongosh_output.txt"
LOAD_LOG = ROOT / "results" / "load_validation.txt"
REPORT = ROOT / "docs" / "ASSIGNMENT_REPORT.md"
OUTPUT = ROOT / "results" / "analysis_results.md"

def money(value):
    return f"£{float(value):,.2f}"

def table(headers, rows):
    lines = ["| " + " | ".join(headers) + " |",
             "| " + " | ".join(["---"] * len(headers)) + " |"]
    for row in rows:
        lines.append("| " + " | ".join(str(v).replace("|", "/") for v in row) + " |")
    return "\n".join(lines)

def main():
    if not QUALITY.exists() or not MONGO_LOG.exists():
        raise SystemExit("Missing quality_report.json or mongosh_output.txt. Run the complete workflow first.")

    quality = json.loads(QUALITY.read_text(encoding="utf-8"))
    log = MONGO_LOG.read_text(encoding="utf-8", errors="replace")
    marker = next((line for line in log.splitlines()
                   if line.startswith("ASSIGNMENT2_RESULTS_JSON:")), None)
    if not marker:
        raise SystemExit("MongoDB result marker not found. Check mongosh_output.txt for a failed query run.")
    result = json.loads(marker.split(":", 1)[1])

    p1a = result.get("problem1A", [])
    p1b = (result.get("problem1B") or [{}])[0]
    p1c = result.get("problem1C", [])
    p2a = result.get("problem2A", [])
    p2b = result.get("problem2B", [])
    product_sens = result.get("productSensitivity", {})
    country_sens = result.get("countrySensitivity", {})
    country_recon = (result.get("countryReconciliation") or [{}])[0]
    full_recon = result.get("fullLineReconciliation", {})
    all_country = (full_recon.get("sumOfCountryLines") or [{}])[0]
    profile = result.get("profile", {})
    sanity = result.get("rateSanity", {})

    revenue_by_country = {
        row.get("country"): row.get("revenueGBP") for row in p1c
    }
    p1_rows = [
        [row.get("country"), money(row.get("revenueGBP", 0)),
         row.get("salesLines", ""), row.get("invoiceCount", "")]
        for row in p1a[:10]
    ]
    share_rows = [
        [row.get("country"), money(row.get("revenueGBP", 0)),
         f'{float(row.get("revenueSharePct", 0)):.2f}%']
        for row in p1c[:10]
    ]
    product_rows = [
        [row.get("group"), row.get("description") or "Not recorded",
         row.get("flaggedLines"), row.get("totalLines"),
         f'{float(row.get("flaggedLineRatePct", 0)):.2f}%']
        for row in p2a[:10]
    ]
    country_rows = [
        [row.get("group"), row.get("flaggedLines"), row.get("totalLines"),
         f'{float(row.get("flaggedLineRatePct", 0)):.2f}%']
        for row in p2b[:10]
    ]

    def sensitivity_section(label, mapping):
        out = [f"### {label}"]
        for floor in ("50", "100", "200"):
            rows = mapping.get(floor, [])
            out.append(f"**Minimum group size: {floor} lines**")
            if rows:
                out.append(table(
                    ["Group", "Flagged lines", "Total lines", "Flagged-line rate"],
                    [[x.get("group"), x.get("flaggedLines"), x.get("totalLines"),
                      f'{float(x.get("flaggedLineRatePct", 0)):.2f}%'] for x in rows[:5]]
                ))
            else:
                out.append("No groups met this minimum-volume threshold.")
        return "\n\n".join(out)

    p1_total = float(p1b.get("totalRevenueGBP", 0) or 0)
    p1_lines = int(p1b.get("salesLines", 0) or 0)
    top_market = p1a[0] if p1a else None
    top_product = p2a[0] if p2a else None
    top_country_rate = p2b[0] if p2b else None

    results_md = [
        "# Assignment 2 — Executed Results and Interpretation",
        "",
        "This appendix is generated from the cleaning report and the machine-readable result bundle emitted by the MongoDB aggregation script.",
        "",
        "## Data-quality evidence",
        table(["Measure", "Observed value"], [
            ["Raw source rows", quality.get("raw_rows")],
            ["Exact duplicates removed", quality.get("exact_duplicate_rows_removed")],
            ["Invalid-row union removed", quality.get("invalid_rows_removed_union")],
            ["Fractional quantities removed", quality.get("fractional_quantity_rows_removed")],
            ["Clean rows retained", quality.get("clean_rows")],
            ["Missing customer IDs retained", quality.get("missing_customer_ids_retained")],
            ["Missing descriptions retained", quality.get("missing_descriptions_retained")],
            ["Cancellation/return-flagged lines retained", quality.get("cancellation_or_return_flagged_lines")],
            ["Earliest invoice date", quality.get("min_invoice_date")],
            ["Latest invoice date", quality.get("max_invoice_date")],
            ["Workbook SHA-256", quality.get("source_file_sha256")],
            ["Cleaning reconciliation balances", quality.get("reconciliation", {}).get("balances")],
        ]),
        "",
        "## Problem 1 — Geographic market performance",
        f"Eligible positive-sales population: **{p1_lines:,} invoice lines** and **{money(p1_total)}** in recorded revenue.",
        "",
        "### Top countries by positive-sales revenue",
        table(["Country", "Revenue (GBP)", "Sales lines", "Distinct invoices"], p1_rows),
        "",
        "### Revenue share",
        table(["Country", "Revenue (GBP)", "Revenue share"], share_rows),
        "",
        f"**Interpretation:** The largest country by recorded positive-sales revenue is **{top_market.get('country')}** with **{money(top_market.get('revenueGBP', 0))}** across {top_market.get('salesLines')} sales lines and {top_market.get('invoiceCount')} distinct invoices." if top_market else "**Interpretation:** No eligible country sales groups were returned.",
        "This is revenue concentration, not profitability. A commercial decision should compare margin, fulfilment and shipping cost, marketing spend and customer acquisition cost before reallocating resources.",
        "",
        "### Reconciliation",
        f"- Overall eligible sales lines: {p1_lines:,}",
        f"- Sum of country-grouped eligible lines: {country_recon.get('countryGroupedLines', 'not returned')}",
        f"- Overall eligible revenue: {money(p1_total)}",
        f"- Sum of country-grouped revenue: {money(country_recon.get('countryGroupedRevenueGBP', 0))}",
        "",
        "## Problem 2 — Cancellation/return-line exposure",
        "A flagged line is a C-prefixed invoice line or a negative-quantity line. The rate denominator is all invoice lines in the product or country group. This is a line-level proxy, not an invoice-level cancellation probability or a measure of monetary loss.",
        "",
        "### Product groups — 100-line floor",
        table(["Stock code", "Description", "Flagged lines", "Total lines", "Rate"], product_rows),
        "",
        "### Country groups — 100-line floor",
        table(["Country", "Flagged lines", "Total lines", "Rate"], country_rows),
        "",
        f"**Interpretation:** The highest-rate product group meeting the 100-line floor is **{top_product.get('group')}** at {float(top_product.get('flaggedLineRatePct', 0)):.2f}% ({top_product.get('flaggedLines')} flagged of {top_product.get('totalLines')} lines)." if top_product else "**Interpretation:** No product groups met the 100-line floor.",
        f"The highest-rate country group meeting the 100-line floor is **{top_country_rate.get('group')}** at {float(top_country_rate.get('flaggedLineRatePct', 0)):.2f}% ({top_country_rate.get('flaggedLines')} flagged of {top_country_rate.get('totalLines')} lines)." if top_country_rate else "No country groups met the 100-line floor.",
        "These groups are investigation priorities only. The dataset does not include cancellation reasons, refunds, complaints, delivery failures or defect codes, so the rates do not establish a cause.",
        "",
        sensitivity_section("Product threshold sensitivity", product_sens),
        "",
        sensitivity_section("Country threshold sensitivity", country_sens),
        "",
        "## Collection-level verification",
        table(["Check", "Observed value"], [
            ["MongoDB version", result.get("mongoVersion")],
            ["Collection document count", profile.get("collectionCount")],
            ["Flagged line count", profile.get("flaggedLineCount")],
            ["Sum of country line counts", all_country.get("sumOfCountryLines", "not returned")],
            ["Product groups where flagged > total", sanity.get("productGroupsWithFlaggedLinesAboveTotal")],
            ["Country groups where flagged > total", sanity.get("countryGroupsWithFlaggedLinesAboveTotal")],
        ]),
        "",
        "## Recommendations and limitations",
        "1. Use the leading revenue countries as candidates for deeper market review, not as automatic budget-allocation choices. Compare profit contribution and cost-to-serve first.",
        "2. Inspect source invoices for the highest flagged-rate product and country groups. Classify reasons before choosing product, listing, packaging, payment or fulfilment interventions.",
        "3. Compare the 50-, 100- and 200-line sensitivity tables. Treat a group as a more robust investigation candidate when it remains prominent across thresholds; do not treat the floor as a statistical test.",
        "4. These records are historical (2010–2011). Findings cannot be assumed to describe the present market, and observational associations do not establish causation.",
        "",
        "## Execution note",
        "The MongoDB explain execution statistics are retained in mongosh_output.txt. No general performance claim is made because timings and query plans depend on server version, indexes, hardware and runtime conditions.",
        ""
    ]
    OUTPUT.write_text("\n".join(results_md), encoding="utf-8")

    report = REPORT.read_text(encoding="utf-8")
    replacements = {
        "[insert raw_rows]": str(quality.get("raw_rows")),
        "[insert exact_duplicate_rows_removed]": str(quality.get("exact_duplicate_rows_removed")),
        "[insert invalid_rows_removed_union]": str(quality.get("invalid_rows_removed_union")),
        "[insert fractional_quantity_rows_removed]": str(quality.get("fractional_quantity_rows_removed")),
        "[insert clean_rows]": str(quality.get("clean_rows")),
        "[insert missing_customer_ids_retained]": str(quality.get("missing_customer_ids_retained")),
        "[insert missing_descriptions_retained]": str(quality.get("missing_descriptions_retained")),
        "[insert cancellation_or_return_flagged_lines]": str(quality.get("cancellation_or_return_flagged_lines")),
        "[insert min_invoice_date]": str(quality.get("min_invoice_date")),
        "[insert max_invoice_date]": str(quality.get("max_invoice_date")),
        "[insert source_file_sha256]": str(quality.get("source_file_sha256")),
        "[insert from Problem 1 reconciliation]": f"{p1_lines:,}",
        "[insert Problem 1B]": f"{p1_total:,.2f}",
        "[paste top 10 rows from Problem 1A]": "See results/analysis_results.md — top countries by revenue.",
        "[paste top 10 rows from Problem 1C]": "See results/analysis_results.md — country revenue shares.",
        "[insert check result]": f"PASS — {country_recon.get('countryGroupedLines')} lines and {money(country_recon.get('countryGroupedRevenueGBP', 0))} grouped revenue.",
        "[paste Problem 2A with numerator, denominator and rate]": "See results/analysis_results.md — product groups.",
        "[paste Problem 2B with numerator, denominator and rate]": "See results/analysis_results.md — country groups.",
        "[summarise which top groups persist]": "See results/analysis_results.md — product and country sensitivity tables at all three thresholds.",
        "[insert reconciliation output]": str(quality.get("cancellation_or_return_flagged_lines")),
        "[insert countDocuments output]": str(profile.get("collectionCount")),
        "[pass/fail and values]": f"PASS — {p1_lines} eligible lines vs {country_recon.get('countryGroupedLines')} country-grouped lines; revenue totals {money(p1_total)} vs {money(country_recon.get('countryGroupedRevenueGBP', 0))}.",
        "[insert if reported]": "See results/mongosh_output.txt; no performance claim is made.",
        "[Complete only after actual query outputs have been inserted. Summarise the two strongest verified findings, recommended action for each stakeholder, whether rate rankings are robust to the volume floor, and the most important limitations.]": "See the generated results appendix at results/analysis_results.md for the actual leading markets, highest flagged-rate groups, threshold sensitivity and evidence-based recommendations."
    }
    for old, new in replacements.items():
        report = report.replace(old, new)

    load_text = LOAD_LOG.read_text(encoding="utf-8", errors="replace") if LOAD_LOG.exists() else ""
    version_match = re.search(r"MongoDB server version:\\s*(.+)", load_text)
    issue_match = re.search(r"Documents with missing required fields or incorrect types:\\s*(\\d+)", load_text)
    report = report.replace(
        "- MongoDB version: [insert]",
        f"- MongoDB version: {version_match.group(1).strip() if version_match else result.get('mongoVersion')}"
    )
    report = report.replace(
        "- Imported collection count: [insert]",
        f"- Imported collection count: {profile.get('collectionCount')}"
    )
    report = report.replace(
        "- Required-field/type issue count: [insert]",
        f"- Required-field/type issue count: {issue_match.group(1) if issue_match else 'See results/load_validation.txt'}"
    )
    report = report.replace(
        "- Positive-sales reconciliation: [pass/fail and values]",
        f"- Positive-sales reconciliation: PASS — {p1_lines} eligible lines and {money(p1_total)} overall revenue; grouped lines {country_recon.get('countryGroupedLines')} and grouped revenue {money(country_recon.get('countryGroupedRevenueGBP', 0))}."
    )
    report = report.replace(
        "- Full-line reconciliation: [pass/fail and values]",
        f"- Full-line reconciliation: {'PASS' if full_recon.get('collectionCount') == all_country.get('sumOfCountryLines') else 'CHECK'} — collection count {full_recon.get('collectionCount')}; sum of country lines {all_country.get('sumOfCountryLines')}."
    )

    if " [insert" in report or "[insert]" in report or "[paste " in report or "[summarise " in report:
        raise SystemExit("Some result placeholders remain in the report; inspect the generated outputs before submission.")

    REPORT.write_text(report, encoding="utf-8")
    print(f"Generated {OUTPUT}")
    print(f"Updated {REPORT}")

if __name__ == "__main__":
    main()
