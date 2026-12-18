
import { NextResponse } from "next/server";
import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";

export async function POST(request: Request) {
  try {
    const { exchangeId, participantName, wishlist } =
      await request.json();

    // Validate input
    if (
      !exchangeId?.trim() ||
      !participantName?.trim() ||
      !wishlist?.trim()
    ) {
      return NextResponse.json(
        { message: "All fields are required." },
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

    const participants = result.Item.participants || [];

    // Find participant
    const participant = participants.find(
      (p: { name: string }) =>
        p.name.toLowerCase() === participantName.trim().toLowerCase()
    );

    if (!participant) {
      return NextResponse.json(
        { message: "Participant not found in this exchange." },
        { status: 404 }
      );
    }

    // Save wishlist
    await dynamoDB.send(
      new UpdateCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },
        UpdateExpression: "SET participants = :participants",
        ExpressionAttributeValues: {
          ":participants": participants.map(
            (p: { participantId: string; name: string }) =>
              p.participantId === participant.participantId
                ? { ...p, wishlist: wishlist.trim() }
                : p
          ),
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
