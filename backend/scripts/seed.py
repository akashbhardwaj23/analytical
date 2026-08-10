import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from dateutil import parser as date_parser
from sqlalchemy import delete

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db import Base, SessionLocal, engine
from app.models import Account, Reward, Redemption, Transaction
from app.services import calculate_coins

ROOT = Path(__file__).resolve().parents[1]
DATA_FILE = ROOT / "data" / "transactions.json"

REWARDS = [
    ("coffee-voucher", "Coffee voucher", "₹100 café voucher", 100),
    ("shopping-voucher", "Shopping voucher", "₹250 shopping voucher", 225),
    ("food-cashback", "Food cashback", "₹300 food cashback", 275),
    ("travel-voucher", "Travel voucher", "₹500 travel voucher", 450),
    ("entertainment", "Entertainment pass", "₹600 entertainment credit", 525),
]


def parse_timestamp(value):
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value / 1000, tz=timezone.utc)

    parsed = date_parser.parse(str(value), dayfirst=False)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def normalize_category(value):
    return value.strip() if isinstance(value, str) and value.strip() else "Uncategorized"


def seed():
    Base.metadata.create_all(bind=engine)

    with DATA_FILE.open("r", encoding="utf-8") as f:
        raw = json.load(f)

    with SessionLocal() as db:
        # Seed is intentionally repeatable.
        db.execute(delete(Redemption))
        db.execute(delete(Transaction))
        db.execute(delete(Reward))
        db.execute(delete(Account))

        account = Account(id=1, name="Demo User", coin_balance=0)
        db.add(account)

        total_coins = 0
        for item in raw:
            status = str(item["status"]).upper()
            amount = float(item["amount"])

            transaction = Transaction(
                external_id=item["id"],
                timestamp=parse_timestamp(item["timestamp"]),
                merchant=item["merchant"],
                category=normalize_category(item.get("category")),
                amount=amount,
                currency=item.get("currency", "INR"),
                status=status,
                payment_method=item["payment_method"],
            )
            db.add(transaction)
            total_coins += calculate_coins(amount, status)

        account.coin_balance = total_coins

        for reward_id, name, value, cost in REWARDS:
            db.add(
                Reward(
                    id=reward_id,
                    name=name,
                    description=f"Redeem {value.lower()}.",
                    value=value,
                    coin_cost=cost,
                )
            )

        db.commit()

    print(f"Seeded {len(raw)} transactions.")
    print(f"Initial reward balance: {total_coins} coins.")


if __name__ == "__main__":
    seed()
