import { del } from "@vercel/blob";
import { and, eq, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { generationTask, type GenerationTask } from "@/db/schema/generation";

// Uploads are filed per user, so we can tell whose photo an address points to.
export const uploadFolder = (userId: string) => `uploads/${userId}/`;

function blobPath(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url);
    return hostname.endsWith(".blob.vercel-storage.com")
      ? decodeURIComponent(pathname.slice(1))
      : null;
  } catch {
    return null;
  }
}

// The original's address came from the browser, so it can't be trusted: without
// this check someone could delete another person's picture by sending its address.
async function canDeleteOriginal(task: GenerationTask): Promise<boolean> {
  const path = blobPath(task.originalImageUrl);
  if (!path || path.startsWith("generations/")) return false;
  // Photos uploaded before per-user folders existed have no "uploads/" prefix.
  if (path.startsWith("uploads/") && !path.startsWith(uploadFolder(task.userId))) {
    return false;
  }

  // Keep the photo while any other portrait still uses it.
  const [other] = await db
    .select({ id: generationTask.id })
    .from(generationTask)
    .where(
      and(
        ne(generationTask.id, task.id),
        or(
          eq(generationTask.originalImageUrl, task.originalImageUrl),
          eq(generationTask.generatedImageUrl, task.originalImageUrl),
        ),
      ),
    )
    .limit(1);
  return !other;
}

/**
 * Deletes a finished portrait, and its original photo when nothing else uses it.
 * The files go first: if that fails, the record stays so the user can try again.
 * The credit history is kept on purpose.
 */
export async function deleteGenerationTask(task: GenerationTask): Promise<void> {
  const urls: string[] = [];
  if (task.generatedImageUrl && blobPath(task.generatedImageUrl)) {
    urls.push(task.generatedImageUrl);
  }
  if (await canDeleteOriginal(task)) urls.push(task.originalImageUrl);

  if (urls.length > 0) await del(urls);
  await db.delete(generationTask).where(eq(generationTask.id, task.id));
}
