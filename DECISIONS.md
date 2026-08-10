## Hand-built table
The assignment explicitly prohibits a component-library table and asks for sticky headers, hover/focus, loading/empty/error states and responsive behaviour. fileciteturn0file0L53-L63

The table is plain semantic `<table>` markup with CSS.

## Recharts

The assignment permits use of library like Recharts, Chart.js or D3. Recharts was selected because the required category and monthly charts are small and declarative.

## SQLAlchemy

SQLAlchemy keeps the database schema explicit and separates persistence from FastAPI route handlers.


## API shape

The API returns explicit pagination metadata:

```json
{
  "items": [],
  "page": 1,
  "page_size": 25,
  "total": 10000,
  "pages": 400
}
```
