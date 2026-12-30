import { prisma } from "@/lib/db";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(media.data), {
    headers: { "content-type": media.mimeType, "cache-control": "public, max-age=31536000, immutable" },
  });
}
