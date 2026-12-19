
import { NextResponse } from "next/server";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";
import { createHash } from "crypto";

export async function POST(request: Request) {
  try {
    const { exchangeId } = await request.json();

    const authHeader = request.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";

    if (!exchangeId?.trim() || !token) {
      return NextResponse.json(
        { message: "Exchange ID and participant token are required." },
        { status: 400 }
      );
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const result = await dynamoDB.send(
      new GetCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },
      })
    );

    if (!result.Item) {
      return NextResponse.json(
        { message: "Exchange not found." },
        { status: 404 }
      );
    }

    const exchange = result.Item;
    const participants = exchange.participants || [];

    const participant = participants.find(
      (p: { tokenHash?: string }) => p.tokenHash === tokenHash
    );

    if (!participant) {
      return NextResponse.json(
        { message: "Invalid participant token." },
        { status: 401 }
      );
    }

    // Block participants who have dropped out
    if (participant.isActive === false) {
      return NextResponse.json(
        { message: "You are no longer an active participant in this exchange." },
        { status: 403 }
      );
    }

    if (exchange.matchingStatus !== "COMPLETED") {
      return NextResponse.json(
        { message: "Secret Santa matching is not completed yet." },
        { status: 409 }
      );
    }

    const assignment = (exchange.assignments || []).find(
      (a: { giverId: string }) =>
        a.giverId === participant.participantId
    );

    if (!assignment) {
      return NextResponse.json(
        { message: "Your assignment was not found." },
        { status: 404 }
      );
    }

    const receiver = participants.find(
      (p: { participantId: string }) =>
        p.participantId === assignment.receiverId
    );

    if (!receiver || receiver.isActive === false) {
      return NextResponse.json(
        { message: "Assigned receiver is no longer active." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Your Secret Santa assignment is ready!",
      receiverName: receiver.name,
    });

  } catch (error) {
    console.error("Reveal error:", error);

    return NextResponse.json(
      { message: "Unable to reveal your assignment." },
      { status: 500 }
    );
  }
}
