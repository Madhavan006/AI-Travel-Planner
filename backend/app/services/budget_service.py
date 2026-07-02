from typing import Any, Optional


CATEGORY_WEIGHTS = {
    "backpacker": {
        "accommodation": 0.25,
        "food": 0.20,
        "transport": 0.20,
        "activities": 0.15,
        "shopping_misc": 0.10,
        "emergency_fund": 0.10,
    },
    "comfort": {
        "accommodation": 0.35,
        "food": 0.20,
        "transport": 0.15,
        "activities": 0.15,
        "shopping_misc": 0.10,
        "emergency_fund": 0.05,
    },
    "luxury": {
        "accommodation": 0.40,
        "food": 0.20,
        "transport": 0.10,
        "activities": 0.15,
        "shopping_misc": 0.10,
        "emergency_fund": 0.05,
    },
}


def calculate_optimal_budget(
    total_budget: float,
    duration_days: int,
    travel_style: str = "comfort",
    destination: Optional[str] = None,
) -> dict:
    weights = CATEGORY_WEIGHTS.get(travel_style, CATEGORY_WEIGHTS["comfort"])
    allocation = {}
    for category, weight in weights.items():
        allocation[category] = {
            "amount": round(total_budget * weight, 2),
            "percentage": int(weight * 100),
            "daily": round(total_budget * weight / duration_days, 2),
        }
    return {
        "total_budget": total_budget,
        "duration_days": duration_days,
        "daily_budget": round(total_budget / duration_days, 2),
        "travel_style": travel_style,
        "allocation": allocation,
    }


def find_cheaper_alternatives(
    current_expenses: list[dict],
    budget_limit: float,
) -> list[dict]:
    suggestions = []
    total_spent = sum(e.get("amount", 0) for e in current_expenses)
    if total_spent <= budget_limit:
        return suggestions

    overspent = total_spent - budget_limit
    expensive = [e for e in current_expenses if e.get("amount", 0) > budget_limit * 0.1]

    for expense in sorted(expensive, key=lambda x: x.get("amount", 0), reverse=True):
        if overspent <= 0:
            break
        category = expense.get("category", "")
        amount = expense.get("amount", 0)
        alternative_cost = amount * 0.7
        savings = amount - alternative_cost
        suggestions.append(
            {
                "original_expense_id": str(expense.get("id", "")),
                "category": category,
                "original_amount": amount,
                "alternative_amount": round(alternative_cost, 2),
                "savings": round(savings, 2),
                "suggestion": f"Find cheaper {category} options to save ${savings:.2f}",
            }
        )
        overspent -= savings

    return suggestions


def compare_actual_vs_planned(
    actual_expenses: list[dict],
    planned_budget: float,
    category_budgets: Optional[dict[str, float]] = None,
) -> dict:
    actual_by_category: dict[str, float] = {}
    for expense in actual_expenses:
        cat = expense.get("category", "other")
        actual_by_category[cat] = actual_by_category.get(cat, 0) + expense.get("amount", 0)

    total_actual = sum(actual_by_category.values())
    comparison = {
        "planned_budget": planned_budget,
        "actual_total": round(total_actual, 2),
        "difference": round(planned_budget - total_actual, 2),
        "over_budget": total_actual > planned_budget,
        "percentage_used": round((total_actual / planned_budget) * 100, 2) if planned_budget > 0 else 0,
    }

    if category_budgets:
        category_comparison = {}
        for cat, planned in category_budgets.items():
            actual = actual_by_category.get(cat, 0)
            category_comparison[cat] = {
                "planned": planned,
                "actual": round(actual, 2),
                "difference": round(planned - actual, 2),
                "over_budget": actual > planned,
                "percentage_used": round((actual / planned) * 100, 2) if planned > 0 else 0,
            }
        comparison["category_comparison"] = category_comparison

    return comparison


def suggest_savings(expenses: list[dict], daily_budget: float) -> list[dict]:
    suggestions = []
    for expense in expenses:
        category = expense.get("category", "")
        amount = expense.get("amount", 0)

        if category == "food" and amount > daily_budget * 0.4:
            suggestions.append(
                {
                    "type": "food",
                    "message": f"Consider local eateries instead of restaurants to save on food costs",
                    "potential_saving": round(amount * 0.3, 2),
                }
            )
        elif category == "transport" and amount > daily_budget * 0.3:
            suggestions.append(
                {
                    "type": "transport",
                    "message": "Use public transport instead of taxis to reduce travel costs",
                    "potential_saving": round(amount * 0.5, 2),
                }
            )
        elif category == "accommodation" and amount > daily_budget * 0.5:
            suggestions.append(
                {
                    "type": "accommodation",
                    "message": "Consider hostels or budget hotels to save on accommodation",
                    "potential_saving": round(amount * 0.3, 2),
                }
            )
        elif category == "activities" and amount > daily_budget * 0.3:
            suggestions.append(
                {
                    "type": "activities",
                    "message": "Look for free attractions and walking tours to save on activities",
                    "potential_saving": round(amount * 0.4, 2),
                }
            )
    return suggestions


def optimize_by_category(
    expenses: list[dict],
    budget_allocation: dict[str, float],
) -> dict:
    actual_by_category: dict[str, float] = {}
    for expense in expenses:
        cat = expense.get("category", "other")
        actual_by_category[cat] = actual_by_category.get(cat, 0) + expense.get("amount", 0)

    optimization = {}
    for category, allocated in budget_allocation.items():
        actual = actual_by_category.get(category, 0)
        if actual > allocated:
            optimization[category] = {
                "status": "over_budget",
                "allocated": allocated,
                "spent": round(actual, 2),
                "overspent_by": round(actual - allocated, 2),
                "suggestion": f"Reduce {category} spending by ${actual - allocated:.2f}",
            }
        elif actual < allocated * 0.7:
            optimization[category] = {
                "status": "under_budget",
                "allocated": allocated,
                "spent": round(actual, 2),
                "remaining": round(allocated - actual, 2),
                "suggestion": f"You can reallocate ${allocated - actual:.2f} from {category} to other categories",
            }
        else:
            optimization[category] = {
                "status": "on_track",
                "allocated": allocated,
                "spent": round(actual, 2),
                "remaining": round(allocated - actual, 2),
            }

    return optimization
