from datetime import date
from typing import Optional


def calculate_match_score(
    user_interests: Optional[list[str]],
    other_interests: Optional[list[str]],
    user_destination: Optional[str] = None,
    other_destination: Optional[str] = None,
    user_start: Optional[date] = None,
    other_start: Optional[date] = None,
    user_end: Optional[date] = None,
    other_end: Optional[date] = None,
    user_travel_style: Optional[str] = None,
    other_travel_style: Optional[str] = None,
) -> float:
    score = 0.0
    max_score = 0.0

    if user_interests and other_interests:
        max_score += 40
        user_set = {i.lower() for i in user_interests}
        other_set = {i.lower() for i in other_interests}
        if user_set and other_set:
            common = user_set & other_set
            score += (len(common) / max(len(user_set), len(other_set))) * 40

    if user_destination and other_destination:
        max_score += 25
        if user_destination.lower() == other_destination.lower():
            score += 25

    if user_start and other_start and user_end and other_end:
        max_score += 20
        user_range = set(
            range(user_start.toordinal(), user_end.toordinal() + 1)
        )
        other_range = set(
            range(other_start.toordinal(), other_end.toordinal() + 1)
        )
        overlap = len(user_range & other_range)
        min_duration = min(len(user_range), len(other_range))
        if min_duration > 0:
            score += (overlap / min_duration) * 20

    if user_travel_style and other_travel_style:
        max_score += 15
        if user_travel_style.lower() == other_travel_style.lower():
            score += 15

    return round((score / max_score) * 100, 2) if max_score > 0 else 0


def find_common_interests(
    interests1: Optional[list[str]],
    interests2: Optional[list[str]],
) -> list[str]:
    if not interests1 or not interests2:
        return []
    set1 = {i.lower().strip() for i in interests1}
    set2 = {i.lower().strip() for i in interests2}
    return list(set1 & set2)


def get_match_quality(score: float) -> str:
    if score >= 80:
        return "excellent"
    elif score >= 60:
        return "good"
    elif score >= 40:
        return "fair"
    else:
        return "low"
