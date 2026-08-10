# Assumptions

1. **Single demo user**
   - The brief does not require authentication, so the app uses one seeded demo account.
   - No auth/session system is introduced just to satisfy an unstated requirement.

2. **Reward cap**
   - The brief says coins are one per ₹100 and capped per transaction but does not specify the cap.
   - This implementation chooses a cap of **100 coins per successful transaction**.
   - This is isolated in `backend/app/services/rewards.py`.

3. **Successful payments only**
   - Rewards are earned only when `status = SUCCESS`.
   - `FAILED` and `PENDING` transactions earn no coins.

4. **Negative amounts**
   - The supplied dataset contains negative amounts.
   - They are preserved in the transaction table but do not earn reward coins and are excluded from spend totals.

5. **Missing categories**
   - The supplied dataset contains missing/blank categories.
   - They are normalized to `Uncategorized` during seeding so filtering and charts remain usable.

6. **Mixed timestamps**
   - The supplied dataset contains ISO timestamps, date-only values, day/month/year strings, and epoch milliseconds.
   - The seed script normalizes all timestamps to UTC before inserting them.

7. **Spend analytics**
   - Analytics use successful, positive-value transactions.
   - Failed/pending payments are not treated as spending.

8. **Date filters**
   - The API interprets start/end dates as UTC calendar boundaries.

9. **Redeem is transactional**
   - A redemption deducts the balance and creates a redemption row in one database transaction.
   - If validation fails, no balance mutation is committed.
