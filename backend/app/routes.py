from datetime import datetime, timedelta, timezone
from decimal import Decimal
from math import ceil

from fastapi import APIRouter, Depends, HTTPException,Query
from sqlalchemy import and_, asc, desc, func , or_, select
from sqlalchemy.orm import Session

from .db import get_db
from .models import Account, Redemption, Reward, Transaction
from .schema import (
    AnalyticsOut,
    BalanceOut,
    CategoryPoint,
    MonthlyPoint,
    RedeemIn,
    RedeemOut,
    RewardOut,
    TransactionPage
)

router = APIRouter(prefix="/api")


def transaction_filters(
    search: str | None,
    category: str | None,
    status: str | None,
    min_amount: Decimal | None,
    max_amount: Decimal | None,
    start_date: str | None,
    end_date: str | None,
):
    conditions = []

    if search:
        conditions.append(Transaction.merchant.ilike(f"%{search.strip()}%"))
    if category:
        conditions.append(Transaction.category == category)
    if status:
        conditions.append(Transaction.status == status.upper())
    if min_amount is not None:
        conditions.append(Transaction.amount >= min_amount)
    if max_amount is not None:
        conditions.append(Transaction.amount <= max_amount)

    if start_date:
        try:
            start = datetime.fromisoformat(start_date).replace(tzinfo=timezone.utc)
        except ValueError:
            raise HTTPException(400, "start_date must be YYYY-MM-DD")
        conditions.append(Transaction.timestamp >= start)

    if end_date:
        try:
            end = datetime.fromisoformat(end_date).replace(tzinfo=timezone.utc) + timedelta(days=1)
        except ValueError:
            raise HTTPException(400, "end_date must be YYYY-MM-DD")
        conditions.append(Transaction.timestamp < end)

    return conditions


@router.get("/transactions", response_model=TransactionPage)
def get_transactions(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=10, le=100),
    search: str | None = None,
    category: str | None = None,
    status: str | None = None,
    min_amount: Decimal | None = Query(None, ge=-1000000000),
    max_amount: Decimal | None = Query(None, ge=-1000000000),
    start_date: str | None = None,
    end_date: str | None = None,
    sort_by = "timestamp",
    sort_order = "desc",
):
    conditions = transaction_filters(
        search, category, status, min_amount, max_amount, start_date, end_date
    )

    total = db.scalar(select(func.count()).select_from(Transaction).where(and_(*conditions))) or 0

    column = Transaction.timestamp if sort_by == "timestamp" else Transaction.amount
    order = asc(column) if sort_order == "asc" else desc(column)

    stmt = (
        select(Transaction)
        .where(and_(*conditions))
        .order_by(order, Transaction.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = db.scalars(stmt).all()

    return TransactionPage(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
        pages=ceil(total / page_size) if total else 0,
    )


@router.get("/analytics", response_model=AnalyticsOut)
def analytics(
    db: Session = Depends(get_db),
    search: str | None = None,
    category: str | None = None,
    status: str | None = None,
    min_amount: Decimal | None = Query(None, ge=-1000000000),
    max_amount: Decimal | None = Query(None, ge=-1000000000),
    start_date: str | None = None,
    end_date: str | None = None,
):
    conditions = transaction_filters(
        search, category, status, min_amount, max_amount, start_date, end_date
    )
    # Spend analytics deliberately excludes unsuccessful and negative transactions.
    conditions += [Transaction.status == "SUCCESS", Transaction.amount > 0]

    category_rows = db.execute(
        select(
            Transaction.category,
            func.sum(Transaction.amount).label("total"),
            func.count(Transaction.id).label("count"),
        )
        .where(and_(*conditions))
        .group_by(Transaction.category)
        .order_by(desc(func.sum(Transaction.amount)))
    ).all()

    month_expr = func.to_char(Transaction.timestamp, "YYYY-MM")
    monthly_rows = db.execute(
        select(
            month_expr.label("month"),
            func.sum(Transaction.amount).label("total"),
        )
        .where(and_(*conditions))
        .group_by(month_expr)
        .order_by(month_expr)
    ).all()

    return AnalyticsOut(
        categories=[
            CategoryPoint(category=r.category, total=r.total, count=r.count)
            for r in category_rows
        ],
        monthly=[
            MonthlyPoint(month=r.month, total=r.total)
            for r in monthly_rows
        ],
    )


@router.get("/rewards", response_model=list[RewardOut])
def rewards(db: Session = Depends(get_db)):
    return db.scalars(select(Reward).order_by(Reward.coin_cost)).all()


@router.get("/rewards/balance", response_model=BalanceOut)
def balance(db: Session = Depends(get_db)):
    account = db.get(Account, 1)
    if not account:
        raise HTTPException(500, "Demo account is missing")
    return BalanceOut(coins=account.coin_balance)


@router.post("/rewards/redeem", response_model=RedeemOut)
def redeem(payload: RedeemIn, db: Session = Depends(get_db)):
    # Lock the account row so concurrent requests cannot spend the same coins.
    account = db.scalar(
        select(Account).where(Account.id == 1).with_for_update()
    )
    if not account:
        raise HTTPException(500, "Demo account is missing")

    reward = db.get(Reward, payload.reward_id)
    if not reward:
        raise HTTPException(404, "Reward does not exist")

    if account.coin_balance < reward.coin_cost:
        raise HTTPException(409, "Insufficient coin balance")

    account.coin_balance -= reward.coin_cost
    redemption = Redemption(
        account_id=account.id,
        reward_id=reward.id,
        coins_spent=reward.coin_cost,
        created_at=datetime.now(timezone.utc),
    )
    db.add(redemption)
    db.commit()

    return RedeemOut(
        success=True,
        message=f"{reward.name} redeemed successfully.",
        coins=account.coin_balance,
        reward=RewardOut.model_validate(reward),
    )
