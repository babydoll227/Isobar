// Deletes the signed-in user's account and Pro record. Called from the app's Delete account page.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
  "access-control-allow-methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;
  const jwt = (req.headers.get("authorization") ?? "").replace("Bearer ", "");
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await admin.auth.getUser(jwt);
  if (error || !data.user) return new Response(JSON.stringify({ error: "not signed in" }), { status: 401, headers: { ...cors, "content-type": "application/json" } });
  const { error: delErr } = await admin.auth.admin.deleteUser(data.user.id); // profiles row cascades
  if (delErr) return new Response(JSON.stringify({ error: delErr.message }), { status: 500, headers: { ...cors, "content-type": "application/json" } });
  return new Response(JSON.stringify({ deleted: true }), { headers: { ...cors, "content-type": "application/json" } });
});
