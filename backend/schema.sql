CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  coin_balance INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE transactions (
  id BIGSERIAL PRIMARY KEY,
  external_id VARCHAR(32) Not Null,
  timestamp TIMESTAMPTZ NOT NULL,
  merchant VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  status VARCHAR(20) NOT NULL,
  payment_method VARCHAR(40) NOT NULL
);

CREATE INDEX ix_transactions_timestamp ON transactions(timestamp);
CREATE INDEX ix_transactions_merchant ON transactions(merchant);
CREATE INDEX ix_transactions_category ON transactions(category);
CREATE INDEX ix_transactions_status ON transactions(status);

CREATE INDEX ix_transactions_external_id
  ON transactions(external_id);

CREATE INDEX ix_transactions_timestamp
  ON transactions(timestamp);

CREATE INDEX ix_transactions_merchant
  ON transactions(merchant);

CREATE INDEX ix_transactions_category
  ON transactions(category);

CREATE INDEX ix_transactions_status
  ON transactions(status);

CREATE TABLE rewards (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  coin_cost INTEGER NOT NULL,
  value VARCHAR(80) NOT NULL
);

CREATE TABLE redemptions (
  id SERIAL PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id),
  reward_id VARCHAR(40) NOT NULL REFERENCES rewards(id),
  coins_spent INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
