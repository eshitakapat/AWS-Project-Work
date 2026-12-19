
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateExchange() {
  const [isLoading, setIsLoading] = useState(false);
  const [exchangeName, setExchangeName] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("10");

  const [organizerToken, setOrganizerToken] = useState("");
  const [createdExchangeId, setCreatedExchangeId] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);

    const exchangeData = {
      exchangeName,
      organizerName: organizer,
      budget: Number(budget),
      exchangeDate: date,
      maxParticipants: Number(maxParticipants),
    };

    try {
      const response = await fetch("/api/exchanges", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(exchangeData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setOrganizerToken(result.organizerToken);
      setCreatedExchangeId(result.exchange.exchangeId);

    } catch (error) {
      console.error("Error:", error);
      alert("Failed to create exchange");

    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(organizerToken);
      alert("Organizer token copied successfully!");
    } catch {
      alert("Unable to copy token.");
    }
  };

  if (createdExchangeId) {
    return (
      <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-sm">

          <h1 className="text-3xl font-bold">
            Exchange Created! 🎉
          </h1>

          <p className="mt-4 text-gray-600">
            Your Secret Santa exchange has been created successfully.
          </p>

          <div className="mt-8">
            <label className="font-semibold">
              Organizer Secret Token
            </label>

            <input
              type="password"
              readOnly
              value={organizerToken}
              className="mt-2 w-full rounded-lg border p-3"
            />

            <button
              onClick={handleCopyToken}
              className="mt-3 w-full rounded-full bg-[#e8f0eb] py-3 font-semibold hover:bg-[#d9e8de]"
            >
              Copy Organizer Token
            </button>
          </div>

          <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            ⚠️ Save this token somewhere safe. It will not be shown again.
            You will need it to generate Secret Santa matches.
          </p>

          <button
            onClick={() =>
              router.push(`/exchange/${createdExchangeId}`)
            }
            className="mt-8 w-full rounded-full bg-[#183b32] py-4 font-semibold text-white"
          >
            Go to Exchange Dashboard →
          </button>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">

      <div className="mx-auto max-w-xl">

        <h1 className="text-3xl font-bold">
          Create your gift exchange 🎁
        </h1>

        <p className="mt-3 text-gray-600">
          Set up your Secret Santa event.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6 rounded-2xl bg-white p-8 shadow-sm"
        >

          <div>
            <label className="font-medium">Exchange Name</label>
            <input
              required
              value={exchangeName}
              onChange={(e) => setExchangeName(e.target.value)}
              placeholder="e.g. KIIT Christmas 2026"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">Organizer Name</label>
            <input
              required
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="Your name"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">Gift Budget (₹)</label>
            <input
              required
              type="number"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="1000"
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">Exchange Date</label>
            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="font-medium">Maximum Participants</label>
            <input
              required
              type="number"
              min="3"
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(e.target.value)}
              className="mt-2 w-full rounded-lg border p-3"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#183b32] py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Creating Exchange..." : "Create Exchange →"}
          </button>

        </form>
      </div>
    </main>
  );
}
