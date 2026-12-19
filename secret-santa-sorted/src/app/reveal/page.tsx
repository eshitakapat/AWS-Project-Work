
"use client";

import { useState } from "react";

export default function RevealPage() {
  const [exchangeId, setExchangeId] = useState("");
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [receiverName, setReceiverName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setMessage("");
    setReceiverName("");

    try {
      const response = await fetch("/api/exchanges/reveal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({
          exchangeId: exchangeId.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setMessage(result.message);
      setReceiverName(result.receiverName);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-bold">
          Reveal Your Secret Santa 🎁
        </h1>

        <p className="mt-3 text-gray-600">
          Enter your exchange details to discover whom you're gifting!
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6 rounded-2xl bg-white p-8 shadow-sm"
        >
          <div>
            <label className="font-medium">Exchange ID</label>
            <input
              required
              value={exchangeId}
              onChange={(e) => setExchangeId(e.target.value)}
              placeholder="Enter your Exchange ID"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">Participant Token</label>
            <input
              required
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your private token"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#183b32] py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? "Revealing..."
              : "Reveal My Secret Santa →"}
          </button>
        </form>

        {message && (
          <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
            <p className="font-medium">{message}</p>

            {receiverName && (
              <div className="mt-4 text-center">
                <p className="text-gray-500">
                  You're gifting to...
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  🎄 {receiverName}
                </h2>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
