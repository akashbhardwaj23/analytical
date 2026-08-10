from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric,String, Text,UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base

class Account(Base):
    __tablename__= "accounts"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )
    name : Mapped[str] = mapped_column(
        String(100), nullable=False
    )
    coin_balance : Mapped[int] = mapped_column(
        Integer, nullable=False,
        default=0
    )

    redemptions : Mapped[list["Redemption"]] = relationship(back_populates="accounts")


class Transaction(Base):
    __tablename__ = "transactions"

    id : Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    external_id : Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        index=True
    )

    timestamp : Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        index=True
    )

    merchant : Mapped[str] = mapped_column(
        String(160),
        nullable=False,
        index=True
    )

    category : Mapped[str] = mapped_column(
        String(80),
        nullable=False,
        index=True
    )

    amount : Mapped[Decimal] = mapped_column(
        Numeric(14,2),
        nullable=False
    )
    currency : Mapped[str] = mapped_column(
        String(3),
        nullable=False,
        default="INR"
    )
    status : Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True
    )
    payment_method : Mapped[str] = mapped_column(
        String(40),
        nullable=False
    )


class Reward(Base):
    __tablename__ = "rewards"

    id: Mapped[str] = mapped_column(
        String(40),
        primary_key=True)
    name: Mapped[str] = mapped_column(
        String(120),
        nullable=False)
    description: Mapped[str] = mapped_column(
        Text, 
        nullable=False)
    coin_cost: Mapped[int] = mapped_column(
        Integer, 
        nullable=False)
    value: Mapped[str] = mapped_column(
        String(80), 
        nullable=False)


class Redemption(Base):
    __tablename__ = "redemptions"
    __table_args__ = (
        UniqueConstraint("account_id", "reward_id", "created_at", name="uq_redemption_event"),
    )

    id: Mapped[int] = mapped_column(
        Integer, 
        primary_key=True, 
        autoincrement=True)
    account_id: Mapped[int] = mapped_column(
        ForeignKey("accounts.id"), 
        nullable=False)
    reward_id: Mapped[str] = mapped_column(
        ForeignKey("rewards.id"), 
        nullable=False)
    coins_spent: Mapped[int] = mapped_column(
        Integer, 
        nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        nullable=False)

    accounts: Mapped[Account] = relationship(
        back_populates="redemptions")
    reward: Mapped[Reward] = relationship()

