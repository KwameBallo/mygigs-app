"use server"

import { revalidatePath } from "next/cache"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { destroyCloudinaryVideo } from "@/lib/cloudinary"
import { logAudit } from "@/lib/audit"

// Beheerder handelt een melding af (reviewed) of negeert 'm (dismissed).
export async function setReportStatus(formData: FormData) {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") return
  const id = String(formData.get("id") ?? "")
  const status = String(formData.get("status") ?? "")
  if (!id || !["open", "reviewed", "dismissed"].includes(status)) return
  const admin = createAdminClient()
  await admin.from("reports").update({ status }).eq("id", id)
  revalidatePath("/admin/meldingen")
}

// Beheerder verwijdert een gemelde For You-post, inclusief de media (foto uit
// Storage of video uit Cloudinary). De bijbehorende melding gaat op 'reviewed'.
export async function deleteReportedPost(formData: FormData) {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") return
  const postId = String(formData.get("post_id") ?? "")
  const reportId = String(formData.get("report_id") ?? "")
  if (!postId) return

  const admin = createAdminClient()
  const { data: post } = await admin
    .from("dj_posts")
    .select("id, image_path, media_kind, artist_id")
    .eq("id", postId)
    .maybeSingle()

  if (post?.image_path) {
    if (post.media_kind === "video") {
      await destroyCloudinaryVideo(post.image_path)
    } else {
      await admin.storage.from("media").remove([post.image_path])
    }
  }
  await admin.from("dj_posts").delete().eq("id", postId)

  if (reportId) {
    await admin.from("reports").update({ status: "reviewed" }).eq("id", reportId)
  }

  await logAudit({
    actorId: profile.id,
    action: "post.delete_reported",
    targetType: "post",
    targetId: postId,
  })

  revalidatePath("/admin/meldingen")
  if (post?.artist_id) revalidatePath(`/artists/${post.artist_id}`)
}
