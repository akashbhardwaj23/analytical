export type Transaction = {
  id: number;
  external_id : string
  timestamp: string;
  merchant: string;
  category: string;
  amount: string | number;
  currency: string;
  status: string;
  payment_method: string;
};

export type TransactionPage = {
  items: Transaction[];
  page: number;
  page_size: number;
  total: number;
  pages: number;
};

export type Analytics = {
  categories: { category: string; total: string | number; count: number }[];
  monthly: { month: string; total: string | number }[];
};

export type Reward = {
  id: string;
  name: string;
  description: string;
  coin_cost: number;
  value: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://shimmering-strength-production-5bd6.up.railway.app/api";

function queryString(params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") q.set(key, String(value));
  }
  return q.toString();
}

export async function fetchTransactions(
  params: Record<string, string | number | undefined>,
): Promise<TransactionPage> {
  const response = await fetch(`${API_URL}/transactions?${queryString(params)}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Unable to load transactions.");
  return response.json();
}

export async function fetchAnalytics(
  params: Record<string, string | number | undefined>,
): Promise<Analytics> {
  const response = await fetch(`${API_URL}/analytics?${queryString(params)}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Unable to load analytics.");
  return response.json();
}

export async function fetchRewards(): Promise<Reward[]> {
  const response = await fetch(`${API_URL}/rewards`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load rewards.");
  return response.json();
}

export async function fetchBalance(): Promise<number> {
  const response = await fetch(`${API_URL}/rewards/balance`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load balance.");
  const data = await response.json();
  return data.coins;
}

export async function redeemReward(rewardId: string) {
  const response = await fetch(`${API_URL}/rewards/redeem`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reward_id: rewardId }),
  });

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.detail ?? "Redemption failed.");
  }
  return data as { success: boolean; message: string; coins: number; reward: Reward };
}
