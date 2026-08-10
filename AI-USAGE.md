# AI Usage

AI assistance is used to accelerate scaffolding and review.

## Tools used

- ChatGPT: project structure, FastAPI/SQLAlchemy, React/Next.js component, CSS suggestions, README/decision-document drafting.
- Local Python inspection: checked the supplied transaction dataset for count, category/status distributions and data-shape edge cases.

## Examples of AI output that was changed or rejected

1. An initial approach considered loading all 10,000 transactions into React and filtering locally. It was rejected because the assignment explicitly calls server-side pagination/filtering/sorting stronger approach and the UI should stay smooth.
2. A generic reward  would have treated every transaction amount as reward-eligible. It was changed to award coins only for successful positive payments, because failed/pending transactions should not count as successful payments and the supplied data contains negative values.

