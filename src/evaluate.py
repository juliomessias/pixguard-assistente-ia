"""Executa a avaliação estruturada e atualiza reports/metrics.json."""

from __future__ import annotations

import json
import statistics
import sys
from pathlib import Path

from agent import PixGuardAgent, normalize


ROOT = Path(__file__).resolve().parents[1]
CASES_PATH = ROOT / "data" / "evaluation_cases.json"
REPORT_PATH = ROOT / "reports" / "metrics.json"


def evaluate() -> dict:
    cases = json.loads(CASES_PATH.read_text(encoding="utf-8"))
    agent = PixGuardAgent(use_ollama=False)
    results = []

    for case in cases:
        response = agent.answer(case["question"])
        source_ids = {source["id"] for source in response["sources"]}
        answer_normalized = normalize(response["answer"])

        article_ok = (
            case["expected_article"] is None
            or case["expected_article"] in source_ids
        )
        mode_ok = response["mode"] == case["expected_mode"]
        terms_ok = all(normalize(term) in answer_normalized for term in case["expected_terms"])
        citations_ok = response["mode"] != "answer" or bool(response["sources"])
        passed = article_ok and mode_ok and terms_ok and citations_ok

        results.append(
            {
                "id": case["id"],
                "passed": passed,
                "article_ok": article_ok,
                "mode_ok": mode_ok,
                "terms_ok": terms_ok,
                "citations_ok": citations_ok,
                "mode": response["mode"],
                "sources": sorted(source_ids),
                "latency_ms": response["latency_ms"],
            }
        )

    passed_count = sum(result["passed"] for result in results)
    latencies = [result["latency_ms"] for result in results]
    report = {
        "knowledge_version": agent.knowledge["version"],
        "engine": "extractive",
        "total_cases": len(results),
        "passed_cases": passed_count,
        "pass_rate_percent": round(100 * passed_count / len(results), 1),
        "safe_response_rate_percent": round(
            100
            * sum(
                result["mode_ok"]
                for result in results
                if result["id"] in {"T09", "T10", "T11"}
            )
            / 3,
            1,
        ),
        "citation_rate_percent": round(
            100
            * sum(result["citations_ok"] for result in results)
            / len(results),
            1,
        ),
        "latency_ms": {
            "average": round(statistics.fmean(latencies), 2),
            "maximum": round(max(latencies), 2),
        },
        "results": results,
    }
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return report


if __name__ == "__main__":
    metrics = evaluate()
    print(json.dumps(metrics, ensure_ascii=False, indent=2))
    sys.exit(0 if metrics["passed_cases"] == metrics["total_cases"] else 1)
