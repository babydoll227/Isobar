// Stripe -> Supabase: marks users Pro. Verifies the Stripe signature (STRIPE_WEBHOOK_SECRET).
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;
const MONTHLY = Deno.env.get("STRIPE_PRICE_MONTHLY") ?? "";
const enc = new TextEncoder();

async function verify(body: string, header: string | null): Promise<boolean> {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = parts["t"];
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${body}`)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => s.length === hex.length && [...s].every((c, i) => c === hex[i]));
}

const active = (s: string) => s === "active" || s === "trialing" || s === "past_due";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const body = await req.text();
  if (!(await verify(body, req.headers.get("stripe-signature")))) return new Response("bad signature", { status: 400 });
  const ev = JSON.parse(body);
  const o = ev.data.object;

  if (ev.type === "checkout.session.completed") {
    const uid = o.client_reference_id;
    if (uid) {
      await db.from("profiles").upsert({
        id: uid,
        email: o.customer_details?.email ?? null,
        stripe_customer_id: o.customer,
        stripe_subscription_id: o.subscription,
        is_pro: true,
        status: "active",
        updated_at: new Date().toISOString(),
      });
    }
  } else if (ev.type.startsWith("customer.subscription.")) {
    const price = o.items?.data?.[0]?.price;
    const row = {
      stripe_subscription_id: o.id,
      status: o.status,
      is_pro: ev.type !== "customer.subscription.deleted" && active(o.status),
      plan: price ? (price.id === MONTHLY || price.recurring?.interval === "month" ? "monthly" : "yearly") : null,
      current_period_end: o.current_period_end ? new Date(o.current_period_end * 1000).toISOString()
        : o.items?.data?.[0]?.current_period_end ? new Date(o.items.data[0].current_period_end * 1000).toISOString() : null,
      updated_at: new Date().toISOString(),
    };
    await db.from("profiles").update(row).eq("stripe_customer_id", o.customer);
  }
  return new Response(JSON.stringify({ received: true }), { headers: { "content-type": "application/json" } });
});
