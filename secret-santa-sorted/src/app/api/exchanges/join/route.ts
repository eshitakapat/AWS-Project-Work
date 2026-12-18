import { NextResponse } from "next/server";
import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";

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

    if (participants.length >= exchange.maxParticipants) {
      return NextResponse.json(
        { message: "This exchange is full." },
        { status: 400 }
      );
    }

    if (
      participants.some(
        (p: { name: string }) =>
          p.name.toLowerCase() === participantName.trim().toLowerCase()
      )
    ) {
      return NextResponse.json(
        { message: "This participant has already joined." },
        { status: 409 }
      );
    }

    await dynamoDB.send(
      new UpdateCommand({
        TableName: "SecretSantaExchanges",
        Key: { exchangeId },
        UpdateExpression:
          "SET participants = list_append(if_not_exists(participants, :empty), :newParticipant)",
        ConditionExpression:
          "attribute_exists(exchangeId) AND (attribute_not_exists(participants) OR size(participants) < :max)",
        ExpressionAttributeValues: {
          ":empty": [],
          ":newParticipant": [
            {
              participantId: crypto.randomUUID(),
              name: participantName.trim(),
              joinedAt: new Date().toISOString(),
            },
          ],
          ":max": exchange.maxParticipants,
        },
      })
    );

    return NextResponse.json({
      message: "Successfully joined the exchange!",
    });
  } catch (error) {
    console.error("Join exchange error:", error);

    return NextResponse.json(
      { message: "Unable to join exchange." },
      { status: 500 }
    );
  }
}