from datetime import date, datetime, timezone
from typing import Any, Optional


def parse_date(date_str: str) -> Optional[date]:
    if not date_str:
        return None
    try:
        return date.fromisoformat(date_str)
    except (ValueError, TypeError):
        return None


def parse_datetime(dt_str: str) -> Optional[datetime]:
    if not dt_str:
        return None
    try:
        return datetime.fromisoformat(dt_str)
    except (ValueError, TypeError):
        return None


def format_date(d: date) -> str:
    return d.isoformat() if d else ""


def format_datetime(dt: datetime) -> str:
    return dt.isoformat() if dt else ""


def calculate_duration(start_date: date, end_date: date) -> int:
    return (end_date - start_date).days + 1


def days_until(target_date: date) -> int:
    return (target_date - date.today()).days


def is_trip_ongoing(start_date: date, end_date: date) -> bool:
    today = date.today()
    return start_date <= today <= end_date


def is_trip_upcoming(start_date: date) -> bool:
    return start_date > date.today()


def is_trip_completed(end_date: date) -> bool:
    return end_date < date.today()


def chunk_list(lst: list, chunk_size: int) -> list[list]:
    return [lst[i : i + chunk_size] for i in range(0, len(lst), chunk_size)]


def deep_merge(dict1: dict, dict2: dict) -> dict:
    result = dict1.copy()
    for key, value in dict2.items():
        if key in result and isinstance(result[key], dict) and isinstance(value, dict):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = value
    return result


def safe_float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def safe_int(value: Any, default: int = 0) -> int:
    try:
        return int(value)
    except (ValueError, TypeError):
        return default


def truncate_text(text: str, max_length: int = 200) -> str:
    if len(text) <= max_length:
        return text
    return text[: max_length - 3] + "..."


def now_utc() -> datetime:
    return datetime.now(timezone.utc)
