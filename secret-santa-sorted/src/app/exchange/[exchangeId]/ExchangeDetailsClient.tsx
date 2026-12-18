
"use client";

import { useEffect, useState } from "react";

interface Participant {
  participantId: string;
  name: string;
  joinedAt: string;
}

interface Exchange {
  exchangeId: string;
  exchangeName: string;
  organizerName: string;
  budget: number;
  exchangeDate: string;
  maxParticipants: number;
  participants?: Participant[];
}

export default function ExchangeDetailsClient({
  exchangeId,
}: {
  exchangeId: string;
}) {
  const [exchange, setExchange] = useState<Exchange | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exchangeId);
      alert("Exchange ID copied!");
    } catch {
      alert("Unable to copy Exchange ID.");
    }
  };

  useEffect(() => {
    async function fetchExchange() {
      try {
        const response = await fetch(
          `/api/exchanges/${exchangeId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch exchange."
          );
        }

        setExchange(data.exchange);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchExchange();
  }, [exchangeId]);

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center bg-[#f8f7f2]">
        <p className="text-[#183b32] font-medium">
          Loading exchange details...
        </p>
      </main>
    );
  }

  if (error || !exchange) {
    return (
      <main className="min-h-screen grid place-items-center bg-[#f8f7f2]">
        <p className="text-red-600">
          {error || "Exchange not found."}
        </p>
      </main>
    );
  }

  const participants = exchange.participants || [];

  const progress = Math.min(
    (participants.length / exchange.maxParticipants) * 100,
    100
  );

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8">
          <p className="text-sm font-medium text-[#a16b3d]">
            SECRET SANTA, SORTED 🎁
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            {exchange.exchangeName}
          </h1>

          <p className="mt-3 text-gray-600">
            Your gift exchange, all in one place.
          </p>
        </div>

        <section className="rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold">
            Exchange Details
          </h2>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">

            <div>
              <p className="text-sm text-gray-500">
                Organizer
              </p>
              <p className="mt-1 font-semibold">
                {exchange.organizerName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Budget
              </p>
              <p className="mt-1 font-semibold">
                ₹{exchange.budget}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Exchange Date
              </p>
              <p className="mt-1 font-semibold">
                {exchange.exchangeDate}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Exchange ID
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="break-all font-semibold text-sm">
                  {exchange.exchangeId}
                </p>

                <button
                  onClick={handleCopy}
                  className="rounded-full bg-[#e8f0eb] px-4 py-2 text-sm font-semibold hover:bg-[#d9e8de]"
                >
                  Copy ID
                </button>
              </div>
            </div>

          </div>
        </section>

        <section className="mt-6 rounded-2xl bg-white p-8 shadow-sm">

          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold">
              Participants
            </h2>

            <span className="rounded-full bg-[#e8f0eb] px-4 py-2 text-sm font-semibold">
              {participants.length}/{exchange.maxParticipants}
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#183b32] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          {participants.length === 0 ? (
            <p className="mt-6 text-gray-500">
              No participants have joined yet.
            </p>
          ) : (
            <div className="mt-6 space-y-3">
              {participants.map((participant) => (
                <div
                  key={participant.participantId}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <p className="font-medium">
                    🎁 {participant.name}
                  </p>
                </div>
              ))}
            </div>
          )}

        </section>

      </div>
    </main>
  );
}
