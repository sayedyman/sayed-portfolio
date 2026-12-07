import type { Metadata } from "next";
import { InboxDashboard } from "@/components/admin/InboxDashboard";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { getServerAdminStatus } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Contact Inbox",
  robots: { index: false, follow: false },
};

// Server-side admin gate (FE-14, SEC-CTL-12): the server verifies the
// session and the inbox_admins membership before serving the inbox UI.
// - No session: render the sign-in form (InboxDashboard shows only the
//   form and fetches nothing until the user signs in).
// - Session + membership: render the inbox.
// - Session without membership: render the server-side denial; the inbox
//   UI is never served. The client-side query in InboxDashboard remains
//   as the UI gate after sign-in.
export default async function InquiriesAdminPage() {
  const { user, isAdmin } = await getServerAdminStatus();
  if (user && !isAdmin) {
    return <AccessDenied signedIn />;
  }
  return <InboxDashboard />;
}
