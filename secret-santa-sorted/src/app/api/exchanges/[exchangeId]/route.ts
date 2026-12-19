
import { NextResponse } from "next/server";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { dynamoDB } from "@/lib/dynamodb";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ exchangeId: string }> }
) {
  try {
    const { exchangeId } = await params;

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

    // Remove private wishlist data from participant details
    const safeParticipants = (exchange.participants || []).map(
      (participant: {
  participantId: string;
  name: string;
  joinedAt: string;
  isActive?: boolean;
}) => ({
  participantId: participant.participantId,
  name: participant.name,
  joinedAt: participant.joinedAt,
  isActive: participant.isActive !== false,
})
    );

    return NextResponse.json({
      exchange: {
        ...exchange,
        participants: safeParticipants,
      },
    });
  } catch (error) {
    console.error("Get exchange error:", error);

    return NextResponse.json(
      { message: "Unable to fetch exchange details." },
      { status: 500 }
    );
  }
}
