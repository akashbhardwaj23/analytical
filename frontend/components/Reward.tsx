"use client";

import { useState } from "react";
import { Gift, LoaderCircle } from "lucide-react";

import type { Reward } from "../lib/api/api";

export function Rewards({
  rewards,
  coins,
  onRedeem,
}: {
  rewards: Reward[];
  coins: number;
  onRedeem: (reward: Reward) => Promise<void>;
}) {
  const [selected, setSelected] = useState<Reward | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    if (!selected) return;

    setBusy(true);
    setError("");

    try {
      await onRedeem(selected);
      setSelected(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Redemption failed."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="mt-4 rounded-[40px_0px] border border-neutral-200 p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="m-0 text-[17px] font-semibold tracking-[-0.02em] text-white">
              Rewards
            </h2>

            <p className="mt-1 text-xs text-neutral-200">
              Redeem your coins for simple perks.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.75 rounded-full bg-neutral-900 px-2.5 py-2 text-xs font-extrabold text-white">
            <span>🪙</span>
            {coins.toLocaleString("en-IN")} coins
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {rewards.map((reward) => {
            const affordable = coins >= reward.coin_cost;

            return (
              <article
                key={reward.id}
                className={`
                  flex min-h-47 flex-col rounded-[10px_0px] border
                  border-neutral-200 p-3.75
                  transition
                  ${
                    !affordable
                      ? "bg-neutral-50 opacity-70"
                      : "hover:border-neuytal-300 hover:shadow-sm cursor-pointer"
                  }
                `}
              >
                <div className="mb-3.5 grid h-9.5 w-9.5 place-items-center text-white">
                  <Gift size={30} />
                </div>

                <div className="flex-1">
                  <h3 className="mb-1.25 text-sm font-semibold text-white">
                    {reward.name}
                  </h3>

                  <p className="mb-2.5 text-xs text-neutral-200">
                    {reward.description}
                  </p>

                  <strong className="text-xs font-bold text-white">
                    {reward.coin_cost.toLocaleString("en-IN")} coins
                  </strong>
                </div>

                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => {
                    setError("");
                    setSelected(reward);
                  }}
                  className={`
                    mt-3 min-h-10 w-full rounded-[9px]
                    px-3 text-sm font-bold transition
                    ${
                      affordable
                        ? " cursor-pointer bg-neutral-900 text-white hover:bg-neutral-800 active:bg-neutral-950"
                        : "cursor-not-allowed bg-neutral-200 text-neutral-400"
                    }
                  `}
                >
                  {affordable ? "Redeem" : "Not enough"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[rgba(16,24,40,0.45)] p-5"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) {
              setSelected(null);
            }
          }}
        >
          <section
            className="w-full max-w-110 rounded-[0px_40px] border border-neutral-200 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="redeem-title"
          >
            <div className="mb-3.5 grid h-9.5 w-9.5 place-items-center rounded-[10px] text-white">
              <Gift size={30} />
            </div>

            <h2
              id="redeem-title"
              className="mb-1.75 text-xl font-semibold tracking-[-0.03em] text-white"
            >
              Confirm redemption
            </h2>

            <p className="m-0 text-neutral-200">
              Redeem{" "}
              <strong className="font-semibold text-white">
                {selected.name}
              </strong>{" "}
              for{" "}
              <strong className="font-semibold text-white">
                {selected.coin_cost.toLocaleString("en-IN")} coins
              </strong>
              ?
            </p>

            <div className="my-4 text-sm text-white">
              Balance after redemption:{" "}
              <strong className="font-semibold text-white">
                {(coins - selected.coin_cost).toLocaleString("en-IN")} coins
              </strong>
            </div>

            {error && (
              <div className="my-2.5 px-3 py-2.5 text-xs text-red-600">
                {error}
              </div>
            )}

            <div className="mt-4.5 flex justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setSelected(null)}
                className="
                  min-h-10 rounded-[9px]
                bg-neutral-900 px-3
                cursor-pointer
                  text-sm font-bold text-white
                  transition
                  hover:bg-neutral-800 active:bg-neutral-950
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={confirm}
                className="
                  inline-flex min-h-10 items-center
                  gap-1.5 rounded-[9px]
                  bg-neutral-600 px-3
                  cursor-pointer
                  text-sm font-bold text-white
                  transition
                  hover:bg-neutral-800
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {busy && (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                )}

                {busy ? "Redeeming..." : "Confirm"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}