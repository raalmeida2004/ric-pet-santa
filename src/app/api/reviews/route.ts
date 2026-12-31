import { NextResponse } from "next/server";
import { getPublicReviews } from "@/lib/reviews/queries";

export const dynamic = "force-dynamic";

// Open to everyone: the reviews shown on the home page.
export async function GET(): Promise<NextResponse> {
  try {
    return NextResponse.json({ reviews: await getPublicReviews() });
  } catch (error) {
    console.error("[reviews] could not read reviews:", error);
    return NextResponse.json({ reviews: [] }, { status: 500 });
  }
}
