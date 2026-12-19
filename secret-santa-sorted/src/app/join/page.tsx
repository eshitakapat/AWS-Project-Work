
"use client";

import { useState } from "react";

export default function JoinExchange() {
  const [exchangeId, setExchangeId] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [participantToken, setParticipantToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setMessage("");
    setParticipantToken("");

    try {
      const response = await fetch("/api/exchanges/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          exchangeId: exchangeId.trim(),
          participantName: participantName.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setMessage(result.message);
      setParticipantToken(result.participantToken);

      setExchangeId("");
      setParticipantName("");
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

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(participantToken);
      setMessage("Private token copied successfully!");
    } catch {
      setMessage("Unable to copy token. Please save it manually.");
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-bold">
          Join a gift exchange 🎁
        </h1>

        <p className="mt-3 text-gray-600">
          Enter your exchange details to join the fun.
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
              placeholder="Enter your exchange ID"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">Your Name</label>

            <input
              required
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              placeholder="Enter your name"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#183b32] py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Joining..." : "Join Exchange →"}
          </button>

          {message && (
            <p className="text-center text-sm font-medium">
              {message}
            </p>
          )}

          {participantToken && (
            <div className="rounded-xl border border-[#183b32]/20 bg-[#f8f7f2] p-4">
              <h2 className="font-bold">
                Your Private Participant Token 🔐
              </h2>

              <p className="mt-2 break-all text-sm">
                {participantToken}
              </p>

              <button
                type="button"
                onClick={handleCopyToken}
                className="mt-4 w-full rounded-full bg-[#183b32] py-3 font-semibold text-white"
              >
                Copy Token
              </button>

              <p className="mt-3 text-xs text-gray-600">
                Save this token somewhere safe. You will need it
                to reveal your Secret Santa assignment. Never share it.
              </p>
            </div>
          )}
        </form>
      </div>
    </main>
  );
}
