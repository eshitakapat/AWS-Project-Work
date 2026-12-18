
"use client";

import { useState } from "react";

export default function CreateExchange() {
  const [isLoading, setIsLoading] = useState(false);
  const [exchangeName, setExchangeName] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("10");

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

    alert(result.message);
    console.log("Backend response:", result);

  } catch (error) {
    console.error("Error:", error);
    alert("Failed to create exchange");

  } finally {
    setIsLoading(false);
  }
};

  return (
    <main className="min-h-screen bg-[#f8f7f2] px-6 py-16 text-[#183b32]">

      <div className="mx-auto max-w-xl">

        <h1 className="text-3xl font-bold">
          Create your gift exchange 🎁
        </h1>

        <p className="mt-3 text-gray-600">
          Set up your Secret Santa event.
        </p>

        <form onSubmit={handleSubmit}
          className="mt-10 space-y-6 rounded-2xl bg-white p-8 shadow-sm">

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
