"use client";

import type { Transaction } from "../lib/api/api";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function money(value: string | number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function date(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function TransactionTable({
  items,
  loading,
  error,
  page,
  pages,
  total,
  sortBy,
  sortOrder,
  onSort,
  onPage,
  onRow,
}: {
  items: Transaction[];
  loading: boolean;
  error: string | null;
  page: number;
  pages: number;
  total: number;
  sortBy: "timestamp" | "amount";
  sortOrder: "asc" | "desc";
  onSort: (field: "timestamp" | "amount") => void;
  onPage: (page: number) => void;
  onRow: (transaction: Transaction) => void;
}) {
  const SortIcon = ({
    field,
  }: {
    field: "timestamp" | "amount";
  }) => {
    if (sortBy !== field) {
      return <ArrowUpDown size={14} />;
    }

    return sortOrder === "asc" ? (
      <ArrowUp size={14} />
    ) : (
      <ArrowDown size={14} />
    );
  };

  return (
    <div className="w-full">
      <div className="w-full overflow-x-auto scrollbar-gutter-stable">
        <table className="w-full min-w-190 border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th
                className="
                  sticky top-0 z-10
                  whitespace-nowrap
                  border-y border-neutral-200
                  px-4 py-2.75
                  text-[11px] font-semibold uppercase
                  tracking-[0.07em] text-white
                "
              >
                Merchant
              </th>

              <th
                className="
                  sticky top-0 z-10
                  whitespace-nowrap
                  border-y border-neutral-200
                  px-4 py-2.75
                  text-[11px] font-semibold uppercase
                  tracking-[0.07em] text-white
                "
              >
                Category
              </th>

              <th
                className="
                   sticky top-0 z-10
                  whitespace-nowrap
                  border-y border-neutral-200
                  px-4 py-2.75
                  text-[11px] font-semibold uppercase
                  tracking-[0.07em] text-white
                "
              >
                <button
                  type="button"
                  className="
                    inline-flex items-center gap-1.5
                    border-0 bg-transparent p-0
                    font-inherit text-inherit
                    uppercase tracking-[inherit]
                  "
                  onClick={() => onSort("timestamp")}
                >
                  Date
                  <SortIcon field="timestamp" />
                </button>
              </th>

              <th
                className="
                  sticky top-0 z-10
                  whitespace-nowrap
                  border-y border-neutral-200
                  px-4 py-2.75
                  text-right
                  text-[11px] font-semibold uppercase
                  tracking-[0.07em] text-white
                "
              >
                <button
                  type="button"
                  className="
                    ml-auto inline-flex items-center gap-1.5
                    border-0 bg-transparent p-0
                    font-inherit text-inherit
                    uppercase tracking-[inherit]
                  "
                  onClick={() => onSort("amount")}
                >
                  Amount
                  <SortIcon field="amount" />
                </button>
              </th>

              <th
                className="
                  sticky top-0 z-10
                  whitespace-nowrap
                  border-y border-neutral-200
                  px-4 py-2.75
                  text-[11px] font-semibold uppercase
                  tracking-[0.07em text-white
                "
              >
                Status
              </th>

              <th
                className="
                  sticky top-0 z-10
                  whitespace-nowrap
                  border-y border-neutral-200
                  px-4 py-2.75
                  text-[11px] font-semibold uppercase
                  tracking-[0.07em text-white
                "
              >
                Method
              </th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="
                    px-5 py-12.5
                    text-center text-sm text-white
                  "
                >
                  Loading transactions…
                </td>
              </tr>
            )}

            {/* Error */}
            {!loading && error && (
              <tr>
                <td
                  colSpan={6}
                  className="
                    px-5 py-12.5
                    text-center text-sm text-red-600
                  "
                >
                  {error}
                </td>
              </tr>
            )}

            {!loading && !error && items.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="
                    px-5 py-12.5
                    text-center text-sm text-gray-500
                  "
                >
                  No transactions match your filters.
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              items.map((tx) => {
                const amount = Number(tx.amount);
                const status = tx.status.toLowerCase();

                return (
                  <tr
                    key={tx.id}
                    tabIndex={0}
                    onClick={() => onRow(tx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onRow(tx);
                      }
                    }}
                    className="
                      cursor-pointer
                      outline-none
                      transition-colors duration-100
                      hover:bg-neutral-900
                      focus:bg-neutral-950
                      focus:shadow-[inset_0_0_0_2px_#98a2b3]
                    "
                  >
                    <td
                      className="
                        whitespace-nowrap
                        border-b border-neutral-200
                        px-4 py-3.25
                        text-[13px]
                      "
                    >
                      <div className="font-bold text-white">
                        {tx.merchant}
                      </div>

                      <div className="mt-0.75 text-[10px] text-neutral-200">
                        {tx.id}
                      </div>
                    </td>

                    <td
                      className="
                        whitespace-nowrap
                        border-b border-neutral-200
                        px-4 py-3.25
                        text-[13px] text-white/600
                      "
                    >
                      {tx.category}
                    </td>

                    <td
                      className="
                        whitespace-nowrap
                        border-b border-neutral-200
                        px-4 py-3.25
                        text-[13px] text-white/600
                      "
                    >
                      {date(tx.timestamp)}
                    </td>

                    <td
                      className={`
                        whitespace-nowrap
                        border-b border-neutral-200
                        px-4 py-3.25
                        text-right text-[13px]
                        tabular-nums
                        ${
                          amount < 0
                            ? "text-red-600"
                            : "text-white"
                        }
                      `}
                    >
                      {money(tx.amount, tx.currency)}
                    </td>

                    <td
                      className="
                        whitespace-nowrap
                        border-b border-neutral-200
                        px-4 py-3.25
                        text-[13px]
                      "
                    >
                      <span
                        className={`
                          inline-flex rounded-lg
                          px-2 py-1
                          text-[10px] font-extrabold
                          ${
                            status === "success"
                              ? "bg-green-50 text-green-600"
                              : status === "pending"
                                ? "bg-yellow-50 text-yellow-600"
                                : status === "failed"
                                  ? "bg-red-50 text-red-600"
                                  : "bg-gray-100 text-gray-600"
                          }
                        `}
                      >
                        {tx.status}
                      </span>
                    </td>

                    <td
                      className="
                        whitespace-nowrap
                        border-b border-neutral-200
                        px-4 py-3.25
                        text-[13px] text-white/600
                      "
                    >
                      {tx.payment_method}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <div
        className="
          flex items-center justify-between
          gap-4
          px-4 py-3
          text-xs text-white
          max-[520px]:flex-col
          max-[520px]:items-start
        "
      >
        <span>
          {total.toLocaleString("en-IN")} transactions
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1 || loading}
            onClick={() => onPage(page - 1)}
            className="
              grid h-8 w-8 place-items-center
              rounded-lg border border-neutral-200
              text-white
              transition
              hover:bg-neutral-600
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <ChevronLeft size={16} />
          </button>

          <span className="whitespace-nowrap">
            Page {page} of {Math.max(pages, 1)}
          </span>

          <button
            type="button"
            aria-label="Next page"
            disabled={page >= pages || loading}
            onClick={() => onPage(page + 1)}
            className="
              grid h-8 w-8 place-items-center
              cursor-pointer
              rounded-lg border border-neutral-200
              bg-white
              text-black
              transition
              hover:bg-neutral-50
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}