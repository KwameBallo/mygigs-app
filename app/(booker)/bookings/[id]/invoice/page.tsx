import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// De losse factuurpagina is samengevoegd met de fiscale factuur op /invoices/[id].
// Die is wit met merkbalk, sequentieel genummerd en een onveranderlijke snapshot.
// Oude links naar /bookings/[id]/invoice sturen we door naar de verkoopfactuur.
export default async function LegacyInvoiceRedirect({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(`/login?next=/bookings/${id}/invoice`)

  // RLS zorgt dat alleen de betrokken boeker/DJ de factuur kan ophalen.
  const { data: inv } = await supabase
    .from("invoices")
    .select("id")
    .eq("booking_id", id)
    .eq("kind", "dj_sale")
    .maybeSingle()

  redirect(inv?.id ? `/invoices/${inv.id}` : "/bookings")
}
