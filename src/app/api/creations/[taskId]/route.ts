import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { generationTask } from "@/db/schema/generation";
import { getServerSession } from "@/lib/auth/get-session";
import { deleteGenerationTask } from "@/lib/generation/delete-task";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ taskId: string }> },
): Promise<NextResponse> {
  const session = await getServerSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { taskId } = await context.params;

  // Someone else's portrait looks the same as one that doesn't exist.
  const [task] = await db
    .select()
    .from(generationTask)
    .where(
      and(
        eq(generationTask.id, taskId),
        eq(generationTask.userId, session.user.id),
      ),
    )
    .limit(1);

  if (!task) {
    return NextResponse.json({ error: "Portrait not found." }, { status: 404 });
  }

  if (task.status !== "success" && task.status !== "fail") {
    return NextResponse.json(
      { error: "This portrait is still being made. Try again when it's done." },
      { status: 409 },
    );
  }

  try {
    await deleteGenerationTask(task);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[creations] delete failed:", error);
    return NextResponse.json(
      { error: "Could not delete it. Please try again." },
      { status: 500 },
    );
  }
}
