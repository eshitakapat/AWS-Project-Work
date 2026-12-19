
import { NextResponse } from "next/server";
import {
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";
import { generateSecretSanta } from "@/lib/matching";
import { createHash } from "crypto";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ exchangeId: string }> }
) {
  try {
    const { exchangeId } = await params;

    // Step 1: Verify organizer token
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

    // Step 2: Fetch exchange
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

    // Step 3: Authenticate organizer
    if (exchange.organizerTokenHash !== organizerTokenHash) {
      return NextResponse.json(
        { message: "Invalid organizer token." },
        { status: 401 }
      );
    }

    const participants = exchange.participants || [];

    // Only active participants can participate
    const activeParticipants = participants.filter(
      (participant: { isActive?: boolean }) =>
        participant.isActive !== false
    );

    const activeCount = exchange.activeParticipantCount;

    if (typeof activeCount !== "number") {
      return NextResponse.json(
        { message: "Active participant count is missing. Please create a new exchange." },
        { status: 409 }
      );
    }

    if (activeParticipants.length !== activeCount) {
      return NextResponse.json(
        { message: "Participant count is inconsistent. Please refresh the exchange." },
        { status: 409 }
      );
    }

    if (activeCount < 2) {
      return NextResponse.json(
        { message: "At least 2 active participants are required." },
        { status: 400 }
      );
    }

    if (exchange.assignments) {
      return NextResponse.json(
        { message: "Matching has already been generated." },
        { status: 409 }
      );
    }

    // Step 4: Generate matching using active participants only
    const assignments = generateSecretSanta(
      activeParticipants.map(
        (participant: {
          participantId: string;
          name: string;
        }) => ({
          participantId: participant.participantId,
          name: participant.name,
        })
      )
    );

    if (!assignments) {
      return NextResponse.json(
        { message: "No valid matching possible." },
        { status: 400 }
      );
    }

    // Step 5: Save matching only if participant count is unchanged
    await dynamoDB.send(
      new UpdateCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },

        UpdateExpression:
          "SET assignments = :assignments, matchingStatus = :status, matchedAt = :matchedAt",

        ConditionExpression:
          "attribute_exists(exchangeId) AND attribute_not_exists(assignments) AND organizerTokenHash = :tokenHash AND activeParticipantCount = :activeCount",

        ExpressionAttributeValues: {
          ":assignments": assignments,
          ":status": "COMPLETED",
          ":matchedAt": new Date().toISOString(),
          ":tokenHash": organizerTokenHash,
          ":activeCount": activeCount,
        },
      })
    );

    return NextResponse.json({
      message: "Secret Santa matching generated successfully!",
    });

  } catch (error) {
    console.error("Matching error:", error);

    if (
      error instanceof Error &&
      error.name === "ConditionalCheckFailedException"
    ) {
      return NextResponse.json(
        {
          message:
            "Matching could not be completed. Participant count or exchange status changed. Please refresh and try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to generate matching." },
      { status: 500 }
    );
  }
}
