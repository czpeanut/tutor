import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

// 老師照片：已核准的老師公開；未核准的只有本人和管理員看得到
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await db.teacherProfile.findUnique({
    where: { userId: id },
    select: { status: true, photoUpdatedAt: true },
  });
  if (!profile?.photoUpdatedAt) return new Response(null, { status: 404 });

  const isPublic = profile.status === "APPROVED";
  if (!isPublic) {
    const viewer = await getCurrentUser();
    if (!viewer || (viewer.role !== "ADMIN" && viewer.id !== id)) return new Response(null, { status: 404 });
  }

  const photo = await db.teacherPhoto.findUnique({ where: { userId: id } });
  if (!photo) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(photo.data), {
    headers: {
      "Content-Type": photo.mimeType,
      // 網址帶 ?v=照片更新時間，換照片網址就會變，所以可以快取一天
      "Cache-Control": isPublic ? "public, max-age=86400" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
