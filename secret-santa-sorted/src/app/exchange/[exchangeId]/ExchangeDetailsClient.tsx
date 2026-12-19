
"use client";

import { useEffect, useState } from "react";

interface Participant {
  participantId: string;
  name: string;
  joinedAt: string;
  isActive?: boolean;
}

interface Exchange {
  exchangeId: string;
  exchangeName: string;
  organizerName: string;
  budget: number;
  exchangeDate: string;
  maxParticipants: number;
  matchingStatus?: string;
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
  const [isMatching, setIsMatching] = useState(false);
  const [matchingMessage, setMatchingMessage] = useState("");
  const [droppingParticipantId, setDroppingParticipantId] =
    useState("");
  const [dropoutMessage, setDropoutMessage] = useState("");

  const fetchExchange = async () => {
    const response = await fetch(
      `/api/exchanges/${exchangeId}`,
      { cache: "no-store" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch exchange.");
    }

    setExchange(data.exchange);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exchangeId);
      alert("Exchange ID copied!");
    } catch {
      alert("Unable to copy Exchange ID.");
    }
  };

  const handleGenerateMatching = async () => {
    const organizerToken = sessionStorage.getItem(
      `organizerToken-${exchangeId}`
    );

    if (!organizerToken) {
      setMatchingMessage(
        "Please verify your organizer access first."
      );
      return;
    }

    setIsMatching(true);
    setMatchingMessage("");

    try {
      const response = await fetch(
        `/api/exchanges/${exchangeId}/match`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${organizerToken}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Matching failed.");
      }

      setMatchingMessage(result.message);
      await fetchExchange();

    } catch (err) {
      setMatchingMessage(
        err instanceof Error
          ? err.message
          : "Unable to generate matching."
      );
    } finally {
      setIsMatching(false);
    }
  };

  const handleDropout = async (participant: Participant) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${participant.name} from this exchange? This will invalidate the current matching.`
    );

    if (!confirmed) return;

    const organizerToken = sessionStorage.getItem(
      `organizerToken-${exchangeId}`
    );

    if (!organizerToken) {
      setDropoutMessage(
        "Please verify your organizer access first."
      );
      return;
    }

    setDroppingParticipantId(participant.participantId);
    setDropoutMessage("");
    setMatchingMessage("");

    try {
      const response = await fetch(
        `/api/exchanges/${exchangeId}/dropout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${organizerToken}`,
          },
          body: JSON.stringify({
            participantId: participant.participantId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to remove participant."
        );
      }

      setDropoutMessage(result.message);

      await fetchExchange();

    } catch (err) {
      setDropoutMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setDroppingParticipantId("");
    }
  };

  useEffect(() => {
    async function loadExchange() {
      try {
        await fetchExchange();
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

    loadExchange();
  }, [exchangeId]);

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center bg-[#f8f7f2]">
        <p className="font-medium text-[#183b32]">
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

  const activeParticipants = participants.filter(
    (participant) => participant.isActive !== false
  );

  const isCompleted =
    exchange.matchingStatus === "COMPLETED";

  const progress = Math.min(
    (activeParticipants.length / exchange.maxParticipants) * 100,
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
              <p className="text-sm text-gray-500">Organizer</p>
              <p className="mt-1 font-semibold">
                {exchange.organizerName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Budget</p>
              <p className="mt-1 font-semibold">
                ₹{exchange.budget}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Exchange Date</p>
              <p className="mt-1 font-semibold">
                {exchange.exchangeDate}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Exchange ID</p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="break-all text-sm font-semibold">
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
              {activeParticipants.length}/{exchange.maxParticipants} Active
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
              {participants.map((participant) => {
                const isActive = participant.isActive !== false;

                return (
                  <div
                    key={participant.participantId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-4"
                  >
                    <div>
                      <p className="font-medium">
                        🎁 {participant.name}
                      </p>

                      <p className={`mt-1 text-sm ${
                        isActive
                          ? "text-green-700"
                          : "text-gray-500"
                      }`}>
                        {isActive ? "Active" : "Dropped out"}
                      </p>
                    </div>

                    {isActive && (
                      <button
                        onClick={() => handleDropout(participant)}
                        disabled={
                          droppingParticipantId === participant.participantId
                        }
                        className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {droppingParticipantId === participant.participantId
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {dropoutMessage && (
            <p className="mt-4 text-sm font-medium">
              {dropoutMessage}
            </p>
          )}

        </section>

        <section className="mt-6 rounded-2xl bg-white p-8 shadow-sm">

          <h2 className="text-xl font-bold">
            Secret Santa Matching
          </h2>

          <div className="mt-4">
            <p className="text-sm text-gray-500">
              Matching Status
            </p>

            <p className={`mt-2 font-semibold ${
              isCompleted ? "text-green-700" : "text-amber-600"
            }`}>
              {isCompleted ? "✓ Completed" : "⏳ Pending"}
            </p>
          </div>

          {!isCompleted && (
            <button
              onClick={handleGenerateMatching}
              disabled={
                isMatching || activeParticipants.length < 2
              }
              className="mt-6 w-full rounded-full bg-[#183b32] py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isMatching
                ? "Generating Matches..."
                : "Generate Secret Santa Matches →"}
            </button>
          )}

          {isCompleted && (
            <p className="mt-5 rounded-xl bg-[#e8f0eb] p-4 font-medium">
              🎉 All Secret Santa assignments have been generated!
              Participants can now reveal their assignments.
            </p>
          )}

          {matchingMessage && (
            <p className="mt-4 text-sm font-medium">
              {matchingMessage}
            </p>
          )}

          {activeParticipants.length < 2 && !isCompleted && (
            <p className="mt-4 text-sm text-gray-500">
              At least 2 active participants are required for matching.
            </p>
          )}

        </section>

      </div>
    </main>
  );
}
