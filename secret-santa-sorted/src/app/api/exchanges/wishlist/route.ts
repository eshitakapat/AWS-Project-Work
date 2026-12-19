
import { NextResponse } from "next/server";
import {
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";
import { createHash } from "crypto";

export async function POST(request: Request) {
  try {
    const { exchangeId, wishlist } = await request.json();

    // Step 1: Get participant token
    const authHeader = request.headers.get("authorization");

    const participantToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";

    if (!exchangeId?.trim() || !wishlist?.trim() || !participantToken) {
      return NextResponse.json(
        { message: "Exchange ID, wishlist and participant token are required." },
        { status: 400 }
      );
    }

    // Step 2: Hash participant token
    const tokenHash = createHash("sha256")
      .update(participantToken)
      .digest("hex");

    // Step 3: Fetch exchange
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

    const participants = result.Item.participants || [];

    // Step 4: Identify participant using token hash
    const participant = participants.find(
      (p: { tokenHash?: string }) => p.tokenHash === tokenHash
    );

    if (!participant) {
      return NextResponse.json(
        { message: "Invalid participant token." },
        { status: 401 }
      );
    }

    // Step 5: Update only this participant's wishlist
    const updatedParticipants = participants.map(
      (p: { participantId: string; wishlist?: string }) =>
        p.participantId === participant.participantId
          ? { ...p, wishlist: wishlist.trim() }
          : p
    );

    await dynamoDB.send(
      new UpdateCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },
        UpdateExpression: "SET participants = :participants",
        ConditionExpression: "attribute_exists(exchangeId)",
        ExpressionAttributeValues: {
          ":participants": updatedParticipants,
        },
      })
    );

    return NextResponse.json({
      message: "Wishlist saved successfully!",
    });

  } catch (error) {
    console.error("Save wishlist error:", error);

    return NextResponse.json(
      { message: "Unable to save wishlist." },
      { status: 500 }
    );
  }
}
