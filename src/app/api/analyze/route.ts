import { NextRequest, NextResponse } from "next/server";
import { analyzeThreat } from "@/lib/agents";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { input, context } = body;

    if (!input || typeof input !== "string") {
      return NextResponse.json({ error: "Input is required" }, { status: 400 });
    }

    if (input.length > 50000) {
      return NextResponse.json({ error: "Input too large (max 50,000 chars)" }, { status: 400 });
    }

    const report = await analyzeThreat(input, context || "");
    return NextResponse.json(report);
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
