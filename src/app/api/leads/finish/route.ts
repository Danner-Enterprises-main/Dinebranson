import { after } from "next/server";
import { forwardLead, visitorFrom } from "../../../../lib/smash";

// Called by the coupon form when the visitor leaves the follow-up questions, so the lead goes to
// sales right away instead of waiting out the hold. It can only send a lead that is already complete
// and not yet sent, and only by its unguessable ID.
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let id = "";
  try { id = String(((await request.json()) as { id?: unknown }).id ?? ""); } catch { /* not JSON */ }
  if (!UUID.test(id)) return new Response(null, { status: 400 });
  const visitor = visitorFrom(request.headers);
  after(() => forwardLead(id, visitor, 0));
  return new Response(null, { status: 202 });
}
