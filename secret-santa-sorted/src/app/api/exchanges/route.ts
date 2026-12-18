import { NextResponse } from "next/server";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";
import { dynamoDB } from "@/lib/dynamodb";



export async function POST(request: Request) {
  try {
    const data = await request.json();

    const exchange = {
      exchangeId: randomUUID(),
      exchangeName: data.exchangeName,
      organizerName: data.organizerName,
      budget: Number(data.budget),
      exchangeDate: data.exchangeDate,
      maxParticipants: Number(data.maxParticipants),
      createdAt: new Date().toISOString(),
    };

    await dynamoDB.send(
      new PutCommand({
        TableName: "SecretSantaExchanges",
        Item: exchange,
      })
    );

    return NextResponse.json({
      message: "Exchange created successfully!",
      exchange,
    });
  } catch (error) {
    console.error("DynamoDB error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}