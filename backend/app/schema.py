from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    external_id: str
    timestamp: datetime
    merchant: str
    category: str
    amount: Decimal
    currency: str
    status: str
    payment_method: str


class TransactionPage(BaseModel):
    items: list[TransactionOut]
    page: int
    page_size: int
    total: int
    pages: int


class CategoryPoint(BaseModel):
    category: str
    total: Decimal
    count: int


class MonthlyPoint(BaseModel):
    month: str
    total: Decimal


class AnalyticsOut(BaseModel):
    categories: list[CategoryPoint]
    monthly: list[MonthlyPoint]


class RewardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    coin_cost: int
    value: str


class BalanceOut(BaseModel):
    coins: int


class RedeemIn(BaseModel):
    reward_id: str = Field(min_length=1, max_length=40)


class RedeemOut(BaseModel):
    success: bool
    message: str
    coins: int
    reward: RewardOut
