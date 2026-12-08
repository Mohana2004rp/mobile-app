"""
CareerPath Python Readiness & Skill-Gap Analytics Engine.
Reads JSON payload from stdin containing user skill ratings, target track skills,
and roadmap completion, then computes weighted readiness score, skill gap priorities,
estimated weeks to job-readiness, and career match insights.
"""

import json
import sys
from typing import Any, Dict, List


def analyze_readiness(payload: Dict[str, Any]) -> Dict[str, Any]:
    skills: List[Dict[str, Any]] = payload.get("skills", [])
    topics_total: int = int(payload.get("topics_total", 7))
    topics_completed: int = int(payload.get("topics_completed", 0))
    quiz_avg: float = float(payload.get("quiz_avg", 0.0))

    if not skills:
        return {
            "readiness_pct": 0,
            "skill_score_pct": 0,
            "roadmap_score_pct": 0,
            "completed_skills": 0,
            "pending_skills": 0,
            "category_breakdown": [],
            "top_gaps": [],
            "estimated_weeks": 12,
            "recommendation": "Rate your skills (1-5) to unlock personalized AI readiness insights.",
        }

    total_weighted = 0.0
    max_weighted = 0.0
    completed_skills = 0
    pending_skills = 0
    category_map: Dict[str, Dict[str, float]] = {}
    gaps: List[Dict[str, Any]] = []

    for s in skills:
        rating = float(s.get("rating", 0))
        target = float(s.get("target_level", 4))
        weight = float(s.get("weight", 1.0))
        category = s.get("category", "Core")

        if rating >= 3:
            completed_skills += 1
        else:
            pending_skills += 1

        effective = min(rating, 5.0)
        total_weighted += (effective / 5.0) * weight
        max_weighted += weight

        if category not in category_map:
            category_map[category] = {"earned": 0.0, "max": 0.0, "count": 0}
        category_map[category]["earned"] += (effective / 5.0) * 100.0
        category_map[category]["max"] += 100.0
        category_map[category]["count"] += 1

        gap_val = max(0.0, target - rating)
        if gap_val > 0:
            gaps.append(
                {
                    "skill_id": s.get("id"),
                    "name": s.get("name"),
                    "category": category,
                    "current": int(rating),
                    "target": int(target),
                    "gap": round(gap_val, 1),
                    "priority_score": round(gap_val * weight, 2),
                }
            )

    skill_pct = (total_weighted / max_weighted * 100.0) if max_weighted > 0 else 0.0
    roadmap_pct = (topics_completed / topics_total * 100.0) if topics_total > 0 else 0.0

    # Pure skill readiness matches UI: "Rate your skills (1-5) to calculate your readiness."
    # If skills are all 0, readiness is 0%; otherwise weighted blend with small roadmap/quiz boost
    if all(float(s.get("rating", 0)) == 0 for s in skills):
        readiness_pct = 0
    else:
        readiness_pct = round(min(100.0, skill_pct * 0.8 + roadmap_pct * 0.15 + quiz_avg * 0.05))

    category_breakdown = [
        {
            "category": cat,
            "percentage": round(vals["earned"] / vals["max"] * 100.0) if vals["max"] > 0 else 0,
            "count": int(vals["count"]),
        }
        for cat, vals in category_map.items()
    ]

    gaps.sort(key=lambda x: x["priority_score"], reverse=True)
    top_gaps = gaps[:5]

    remaining_gap_points = sum(g["gap"] for g in gaps)
    estimated_weeks = max(1, round(remaining_gap_points * 0.45)) if remaining_gap_points > 0 else 1

    if readiness_pct == 0:
        recommendation = "Start by rating your 12 core skills (1-5) to calculate your baseline readiness."
    elif readiness_pct < 40:
        top_name = top_gaps[0]["name"] if top_gaps else "core fundamentals"
        recommendation = f"Focus first on {top_name} and finish your next roadmap milestone to cross 40% readiness."
    elif readiness_pct < 75:
        top_name = top_gaps[0]["name"] if top_gaps else "system architecture"
        recommendation = f"Strong momentum! Closing your gap in {top_name} will accelerate interview readiness."
    else:
        recommendation = "Interview-ready trajectory! Take the Tech Quiz and polish portfolio projects."

    return {
        "readiness_pct": int(readiness_pct),
        "skill_score_pct": round(skill_pct),
        "roadmap_score_pct": round(roadmap_pct),
        "completed_skills": completed_skills,
        "pending_skills": pending_skills,
        "category_breakdown": category_breakdown,
        "top_gaps": top_gaps,
        "estimated_weeks": estimated_weeks,
        "recommendation": recommendation,
        "engine": "python-readiness-v1",
    }


def main() -> None:
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
        result = analyze_readiness(payload)
        sys.stdout.write(json.dumps(result))
    except Exception as exc:
        sys.stdout.write(json.dumps({"error": str(exc), "readiness_pct": 0}))
        sys.exit(1)


if __name__ == "__main__":
    main()
