from math import floor

COIN_DIVISOR = 100
COIN_CAP = 100


def calculate_coins(amount: float, status: str) -> int:
    """One coin per ₹100, capped at 100 coins per successful transaction."""
    if status.upper() != "SUCCESS" or amount <= 0:
        return 0
    return min(floor(amount / COIN_DIVISOR), COIN_CAP)
