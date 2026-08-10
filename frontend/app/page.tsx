"use client";

import { Search, SlidersHorizontal, WalletCards, X } from "lucide-react"


import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchAnalytics,
  fetchBalance,
  fetchRewards,
  fetchTransactions,
  redeemReward,
  type Reward,
  type Transaction,
} from "../lib/api/api"
import { CategoryChart } from "@/components/CategoryChart";
import { Rewards } from "@/components/Reward";
import { TransactionTable } from "@/components/TransactionTable";

type Filters = {
  search: string;
  category: string;
  status: string;
  min_amount: string;
  max_amount: string;
  start_date: string;
  end_date: string;
};

const initialFilters: Filters = {
  search: "",
  category: "",
  status: "",
  min_amount: "",
  max_amount: "",
  start_date: "",
  end_date: "",
};

function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}


export default function Home() {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const debouncedSearch = useDebouncedValue(filters.search);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<"timestamp" | "amount">("timestamp");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [tableLoading, setTableLoading] = useState(true);
  const [tableError, setTableError] = useState<string | null>(null);

  const [analytics, setAnalytics] = useState<{ categories: { category: string; total: string | number; count: number }[]; monthly: { month: string; total: string | number }[] }>({ categories: [], monthly: [] });
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const [coins, setCoins] = useState(0);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [toast, setToast] = useState("");

  const apiParams = useMemo(() => ({
    search: debouncedSearch,
    category: filters.category,
    status: filters.status,
    min_amount: filters.min_amount,
    max_amount: filters.max_amount,
    start_date: filters.start_date,
    end_date: filters.end_date,
  }), [debouncedSearch, filters.category, filters.status, filters.min_amount, filters.max_amount, filters.start_date, filters.end_date]);

  const loadTable = useCallback(async () => {
    setTableLoading(true);
    setTableError(null);
    try {
      const result = await fetchTransactions({
        ...apiParams,
        page,
        page_size: 25,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setTransactions(result.items);
      setTotal(result.total);
      setPages(result.pages);
    } catch (error) {
      setTableError(error instanceof Error ? error.message : "Unable to load transactions.");
    } finally {
      setTableLoading(false);
    }
  }, [apiParams, page, sortBy, sortOrder]);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsError(null);
    try {
      setAnalytics(await fetchAnalytics(apiParams));
    } catch (error) {
      setAnalyticsError(error instanceof Error ? error.message : "Unable to load analytics.");
    }
  }, [apiParams]);

  useEffect(() => { loadTable(); }, [loadTable]);
  useEffect(() => { loadAnalytics(); }, [loadAnalytics]);

  useEffect(() => {
    Promise.all([fetchBalance(), fetchRewards()])
      .then(([balance, rewardList]) => {
        setCoins(balance);
        setRewards(rewardList);
      })
      .catch(() => setToast("Could not load rewards."));
  }, []);

  useEffect(() => {
    setPage(1);
  }, [apiParams]);

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters(initialFilters);
    setPage(1);
  }

  function toggleSort(field: "timestamp" | "amount") {
    if (sortBy === field) {
      setSortOrder((value) => value === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder(field === "amount" ? "desc" : "desc");
    }
    setPage(1);
  }

  async function handleRedeem(reward: Reward) {
    try {
      const result = await redeemReward(reward.id);
      setCoins(result.coins);
      setToast(result.message);
    } catch (error) {
      throw error;
    }
  }

  const categoryOptions = analytics.categories.map((item) => item.category);
  return (
    <main className="min-h-100">
      <header className="topbar">
        <div className="brand">
          <div className="text-white"><WalletCards size={30} /></div>
          <div>
            <div className="brand-name text-white text-xl">AnalyticalPay</div>
            <div className="brand-subtitle text-xs text-white">Spend & rewards</div>
          </div>
        </div>
        <div className="text-right text-white">
          <h4>Reward balance</h4>
          <strong>{coins.toLocaleString("en-IN")} <small>coins</small></strong>
        </div>
      </header>


      <div className="mx-auto w-full max-w-360 px-4 pb-12 pt-8 sm:px-6 lg:px-14">
        <section className="my-3 mb-7">
          <div>
            <p className="mb-1.75 text-[11px] font-extrabold tracking-[0.13em] text-white/800">
              PERSONAL FINANCE
            </p>

            <h1 className="text-[30px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
              Your spending, at a glance.
            </h1>

            <p className="mt-3 max-w-170 text-sm leading-[1.6] text-white/600">
              Explore transactions, understand your monthly spend, and turn
              successful payments into rewards.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 items-center gap-2.25 rounded-[40px_0px] border border-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-[auto_minmax(200px,1.8fr)_repeat(6,minmax(100px,1fr))_auto]">
          <div className="flex items-center gap-2 px-1.5 text-sm font-bold sm:col-span-2 lg:col-span-1">
            <SlidersHorizontal size={16} />
            Filters
          </div>

          <div className="flex h-10 min-w-0 items-center gap-2 rounded-xl  border border-neutral-200 px-2.5 text-white focus-within:border-neutral-200 focus-within:ring-1 focus-within:ring-neutral-100 sm:col-span-2 lg:col-span-1">
            <Search size={17} />

            <input
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              placeholder="Search merchants…"
              aria-label="Search merchants"
              className="w-full min-w-0 border-0 bg-transparent text-sm text-white outline-none placeholder:text-neutral-200"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => setFilter("category", e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-neutral-200 bg-transparent px-2 text-sm text-white outline-none focus:border-neutral-200 focus:ring-1 focus:ring-gray-100"
          >
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}
            className="h-10 w-full min-w-0 rounded-xl border border-neutral-200 bg-transparent px-2 text-sm text-white outline-none focus:border-neutral-200 focus:ring-1 focus:ring-gray-100"
          >
            <option value="">All statuses</option>
            <option value="SUCCESS">Success</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>

          <input
            type="number"
            value={filters.min_amount}
            onChange={(e) => setFilter("min_amount", e.target.value)}
            placeholder="Min ₹"
            aria-label="Minimum amount"
            className="h-10 w-full min-w-0 rounded-xl border border-neutral-200 bg-transparent px-2 text-sm text-white outline-none placeholder:text-neutral-200 focus:border-neutral-200 focus:ring-1 focus:ring-neutral-100"
          />

          <input
            type="number"
            value={filters.max_amount}

            onChange={(e) => setFilter("max_amount", e.target.value)}
            placeholder="Max ₹"
            aria-label="Maximum amount"
            className="h-10 w-full min-w-0 rounded-xl border border-neutral-200 bg-transparent px-2 text-sm text-white outline-none placeholder:text-neutral-200 focus:border-neutral-200 focus:ring-1 focus:ring-neutral-100"
          />

          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => setFilter("start_date", e.target.value)}
            aria-label="Start date"
            className="h-10 w-full min-w-0 rounded-xl border border-neutral-300 bg-transparent px-2 text-sm text-white outline-none focus:border-neutral-200 focus:ring-1 focus:ring-neutral-100 -[&::-webkit-calendar-picker-indicator]:bg-red-500"
          />

          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => setFilter("end_date", e.target.value)}
            aria-label="End date"
            className="h-10 w-full min-w-0 rounded-xl border border-neutral-300 bg-transparent px-2 text-sm text-white outline-none focus:border-neutral-200 focus:ring-1 focus:ring-neutral-100"
          />

          <button
            className="flex min-h-10 items-center justify-center gap-0.5 rounded-[0px_20px_0px_10px] border-0 bg-transparent px-2 font-bold cursor-pointer text-white transition hover:bg-neutral-50 hover:text-neutral-900"
            onClick={clearFilters}
            title="Clear filters"
          >
            <X size={16} />
            Clear
          </button>
        </section>

        <section className="my-4 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          <CategoryChart
            data={analytics.categories}
            onCategoryClick={(category) => {
              setFilter("category", category);
              setPage(1);
            }}
          />

        </section>

        {analyticsError && (
          <div className="my-2.5 rounded-[9px] bg-red-50 px-4 py-2 text-xs text-red-600">
            {analyticsError}
          </div>
        )}

        <section className="mt-4 overflow-hidden rounded-[0px_40px] border border-neutral-200 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4 px-5 pt-5">
            <div>
              <h2 className="m-0 text-[17px] font-semibold tracking-[-0.02em]">
                Transactions
              </h2>

              <p className="mt-1 text-xs text-white">
                Server-paginated results across the full dataset.
              </p>
            </div>

            <span className="text-xs text-neutral-200">
              {total.toLocaleString("en-IN")} results
            </span>
          </div>

          <TransactionTable
            items={transactions}
            loading={tableLoading}
            error={tableError}
            page={page}
            pages={pages}
            total={total}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={toggleSort}
            onPage={setPage}
            onRow={setSelectedTransaction}
          />
        </section>

        <Rewards
          rewards={rewards}
          coins={coins}
          onRedeem={handleRedeem}
        />
      </div>

    </main>
  );
}
