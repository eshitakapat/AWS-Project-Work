
import { NextResponse } from "next/server";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID, randomBytes, createHash } from "crypto";
import { dynamoDB } from "@/lib/dynamodb";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const organizerToken = randomBytes(32).toString("hex");

    const organizerTokenHash = createHash("sha256")
      .update(organizerToken)
      .digest("hex");

    const exchange = {
      exchangeId: randomUUID(),
      exchangeName: data.exchangeName,
      organizerName: data.organizerName,
      budget: Number(data.budget),
      exchangeDate: data.exchangeDate,
      maxParticipants: Number(data.maxParticipants),
      organizerTokenHash,
      matchingStatus: "PENDING",
      createdAt: new Date().toISOString(),
      activeParticipantCount: 0,
    };

    await dynamoDB.send(
      new PutCommand({
        TableName: "SecretSantaExchanges",
        Item: exchange,
      })
    );

    return NextResponse.json({
      message: "Exchange created successfully!",
      exchange: {
        ...exchange,
        organizerTokenHash: undefined,
      },
      organizerToken,
    });
  } catch (error) {
    console.error("DynamoDB error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
