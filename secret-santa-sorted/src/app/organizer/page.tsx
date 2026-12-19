
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OrganizerAccess() {
  const [exchangeId, setExchangeId] = useState("");
  const [organizerToken, setOrganizerToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/exchanges/${exchangeId}/organizer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ organizerToken }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      // Keep the token for this browser session
      sessionStorage.setItem(
        `organizerToken-${exchangeId}`,
        organizerToken
      );

      router.push(`/exchange/${exchangeId}`);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify organizer."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-sm">

        <h1 className="text-3xl font-bold">
          Welcome Back, Organizer! 🎁
        </h1>

        <p className="mt-3 text-gray-600">
          Enter your exchange details to access your dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          <div>
            <label className="font-medium">Exchange ID</label>
            <input
              required
              value={exchangeId}
              onChange={(e) => setExchangeId(e.target.value.trim())}
              placeholder="Enter your Exchange ID"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">
              Organizer Secret Token
            </label>
            <input
              required
              type="password"
              value={organizerToken}
              onChange={(e) => setOrganizerToken(e.target.value)}
              placeholder="Enter your organizer token"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#183b32] py-4 font-semibold text-white disabled:opacity-60"
          >
            {isLoading
              ? "Verifying..."
              : "Access Organizer Dashboard →"}
          </button>

        </form>
      </div>
    </main>
  );
}
