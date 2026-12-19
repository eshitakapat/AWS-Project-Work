
import { NextResponse } from "next/server";
import {
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";
import { createHash } from "crypto";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ exchangeId: string }> }
) {
  try {
    const { exchangeId } = await params;

    // Verify organizer token
    const authHeader = request.headers.get("authorization");

    const organizerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";

    if (!organizerToken) {
      return NextResponse.json(
        { message: "Organizer token is required." },
        { status: 401 }
      );
    }

    const organizerTokenHash = createHash("sha256")
      .update(organizerToken)
      .digest("hex");

    const { participantId } = await request.json();

    if (!participantId?.trim()) {
      return NextResponse.json(
        { message: "Participant ID is required." },
        { status: 400 }
      );
    }

    // Fetch exchange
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

    // Authenticate organizer
    if (exchange.organizerTokenHash !== organizerTokenHash) {
      return NextResponse.json(
        { message: "Invalid organizer token." },
        { status: 401 }
      );
    }

    const participants = exchange.participants || [];

    const participantIndex = participants.findIndex(
      (p: { participantId: string }) =>
        p.participantId === participantId
    );

    if (participantIndex === -1) {
      return NextResponse.json(
        { message: "Participant not found." },
        { status: 404 }
      );
    }

    if (participants[participantIndex].isActive === false) {
      return NextResponse.json(
        { message: "Participant has already dropped out." },
        { status: 409 }
      );
    }

    if (typeof exchange.activeParticipantCount !== "number") {
      return NextResponse.json(
        { message: "Active participant count is missing. Please use a newly created exchange." },
        { status: 409 }
      );
    }

    // Update only the selected participant
    await dynamoDB.send(
      new UpdateCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },

        UpdateExpression:
          `SET participants[${participantIndex}].isActive = :false, activeParticipantCount = activeParticipantCount - :one, matchingStatus = :pending REMOVE assignments, matchedAt`,

        ConditionExpression:
          `attribute_exists(exchangeId) AND organizerTokenHash = :tokenHash AND activeParticipantCount > :zero AND (attribute_not_exists(participants[${participantIndex}].isActive) OR participants[${participantIndex}].isActive = :true)`,

        ExpressionAttributeValues: {
          ":false": false,
          ":true": true,
          ":one": 1,
          ":zero": 0,
          ":pending": "PENDING",
          ":tokenHash": organizerTokenHash,
        },
      })
    );

    return NextResponse.json({
      message:
        "Participant dropped out successfully. Active count updated and old matching invalidated.",
    });

  } catch (error) {
    console.error("Dropout error:", error);

    if (
      error instanceof Error &&
      error.name === "ConditionalCheckFailedException"
    ) {
      return NextResponse.json(
        { message: "Participant status or exchange count changed. Please refresh and try again." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to process participant dropout." },
      { status: 500 }
    );
  }
}
