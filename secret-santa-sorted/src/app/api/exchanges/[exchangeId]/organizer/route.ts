
import { NextResponse } from "next/server";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";
import { createHash } from "crypto";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ exchangeId: string }> }
) {
  try {
    const { exchangeId } = await params;

    const { organizerToken } = await request.json();

    if (!organizerToken?.trim()) {
      return NextResponse.json(
        { message: "Organizer token is required." },
        { status: 400 }
      );
    }

    const organizerTokenHash = createHash("sha256")
      .update(organizerToken)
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

    if (result.Item.organizerTokenHash !== organizerTokenHash) {
      return NextResponse.json(
        { message: "Invalid organizer token." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      message: "Organizer verified successfully!",
      exchangeId,
    });

  } catch (error) {
    console.error("Organizer verification error:", error);

    return NextResponse.json(
      { message: "Unable to verify organizer." },
      { status: 500 }
    );
  }
}
