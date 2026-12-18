
import { NextResponse } from "next/server";
import { generateSecretSanta } from "@/lib/matching";

export async function GET() {
  const participants = [
    { participantId: "1", name: "Eshita" },
    { participantId: "2", name: "Aman" },
    { participantId: "3", name: "Riya" },
    { participantId: "4", name: "Rahul" },
  ];

  const forbiddenPairs = [
    {
      participantId1: "1",
      participantId2: "2",
    },
  ];

  const assignments = generateSecretSanta(
    participants,
    forbiddenPairs
  );

  if (!assignments) {
    return NextResponse.json({
      message: "No valid matching possible.",
    });
  }

  const result = assignments.map((assignment) => ({
    giver: participants.find(
      (p) => p.participantId === assignment.giverId
    )?.name,
    receiver: participants.find(
      (p) => p.participantId === assignment.receiverId
    )?.name,
  }));

  return NextResponse.json({
    message: "Matching generated successfully!",
    assignments: result,
  });
}
