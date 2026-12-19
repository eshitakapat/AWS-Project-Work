
"use client";

import { useState } from "react";

export default function Wishlist() {
  const [exchangeId, setExchangeId] = useState("");
  const [participantToken, setParticipantToken] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/exchanges/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${participantToken}`,
        },
        body: JSON.stringify({
          exchangeId,
          wishlist,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save wishlist.");
      }

      setMessage(data.message);
      setWishlist("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">
      <div className="mx-auto max-w-xl">
        <p className="text-sm font-medium text-[#a16b3d]">
          SECRET SANTA, SORTED 🎁
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Your Wishlist ❤️
        </h1>

        <p className="mt-3 text-gray-600">
          Tell your Secret Santa what gifts you would love to receive.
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
              value={participantToken}
              onChange={(e) => setParticipantToken(e.target.value)}
              placeholder="Enter your Participant Token"
              className="mt-2 w-full rounded-lg border p-3"
            />

            <p className="mt-2 text-sm text-gray-500">
              Use the private token you received when joining the exchange.
            </p>
          </div>

          <div>
            <label className="font-medium">
              What would you like as a gift?
            </label>

            <textarea
              required
              value={wishlist}
              onChange={(e) => setWishlist(e.target.value)}
              placeholder="Example: Books, headphones, chocolates..."
              rows={5}
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          {message && (
            <p className="text-green-700">{message}</p>
          )}

          {error && (
            <p className="text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#183b32] py-4 font-semibold text-white disabled:opacity-60"
          >
            {isLoading ? "Saving Wishlist..." : "Save Wishlist →"}
          </button>
        </form>
      </div>
    </main>
  );
}
