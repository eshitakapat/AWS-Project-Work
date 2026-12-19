
import { NextResponse } from "next/server";
import {
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";
import {
  randomBytes,
  createHash,
  randomUUID,
} from "crypto";

export async function POST(request: Request) {
  try {
    const { exchangeId, participantName } = await request.json();

    if (!exchangeId?.trim() || !participantName?.trim()) {
      return NextResponse.json(
        { message: "Exchange ID and name are required." },
        { status: 400 }
      );
    }

    const result = await dynamoDB.send(
      new GetCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },
      })
    );

    if (!result.Item) {
      return NextResponse.json(
        { message: "Exchange not found. Check your Exchange ID." },
        { status: 404 }
      );
    }

    const exchange = result.Item;
    const participants = exchange.participants || [];

    if (exchange.matchingStatus === "COMPLETED") {
      return NextResponse.json(
        { message: "This exchange has already been matched." },
        { status: 409 }
      );
    }

    const activeCount = exchange.activeParticipantCount;

    if (
      typeof activeCount !== "number" ||
      activeCount >= exchange.maxParticipants
    ) {
      return NextResponse.json(
        { message: "This exchange is full." },
        { status: 400 }
      );
    }

    if (
      participants.some(
        (p: { name: string }) =>
          p.name.toLowerCase() ===
          participantName.trim().toLowerCase()
      )
    ) {
      return NextResponse.json(
        { message: "This participant has already joined." },
        { status: 409 }
      );
    }

    const participantToken = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256")
      .update(participantToken)
      .digest("hex");

    const participant = {
      participantId: randomUUID(),
      name: participantName.trim(),
      joinedAt: new Date().toISOString(),
      tokenHash,
      isActive: true,
    };

    await dynamoDB.send(
      new UpdateCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },

        UpdateExpression:
          "SET participants = list_append(if_not_exists(participants, :empty), :newParticipant), activeParticipantCount = activeParticipantCount + :one",

        ConditionExpression:
          "attribute_exists(exchangeId) AND activeParticipantCount < :max AND matchingStatus <> :completed",

        ExpressionAttributeValues: {
          ":empty": [],
          ":newParticipant": [participant],
          ":one": 1,
          ":max": exchange.maxParticipants,
          ":completed": "COMPLETED",
        },
      })
    );

    return NextResponse.json({
      message: "Successfully joined the exchange!",
      participantToken,
    });

  } catch (error) {
    console.error("Join exchange error:", error);

    return NextResponse.json(
      { message: "Unable to join exchange." },
      { status: 500 }
    );
  }
}
