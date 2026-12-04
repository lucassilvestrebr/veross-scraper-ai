// Edge Function: count-leads
// Recebe os filtros do formulário, traduz para o actor da Apify e roda em modo
// "só contar" (sem extrair e sem custo de leads). Devolve a estimativa.
import { ACTOR_ID, hasSearchFilter, toActorInput } from "./mapping.ts";

// Só o site da plataforma (e prévias da Vercel) pode chamar esta função pelo navegador
const ALLOWED = [/^https:\/\/scraper\.veross\.com\.br$/, /^https:\/\/[a-z0-9-]+\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];
let CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "https://scraper.veross.com.br",
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const API = "https://api.apify.com/v2";

function findCount(obj: unknown): number | null {
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  for (const k of ["totalLeadsInSearch", "totalCount", "count", "total", "matchingLeads", "leadsCount"]) {
    const v = o[k];
    if (typeof v === "number" && isFinite(v)) return v;
    if (typeof v === "string" && /^\d+$/.test(v)) return parseInt(v);
  }
  return null;
}

// Token: secret APIFY_TOKEN (se existir) ou tabela protegida public.service_secrets (lida com service role)
let cachedToken: string | null = null;
async function getApifyToken(): Promise<string | null> {
  const env = Deno.env.get("APIFY_TOKEN");
  if (env) return env;
  if (cachedToken) return cachedToken;
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  const headers: Record<string, string> = { apikey: key, "Accept-Profile": "public" };
  if (key.split(".").length === 3) headers.Authorization = `Bearer ${key}`;
  const r = await fetch(`${url}/rest/v1/service_secrets?key=eq.apify_token&select=value`, { headers });
  if (!r.ok) { console.log("count-leads: falha ao ler service_secrets", r.status); return null; }
  const rows = await r.json();
  cachedToken = rows?.[0]?.value || null;
  return cachedToken;
}

// Resposta ao navegador: só o essencial (detalhes técnicos ficam nos logs do servidor)
const fail = (code: string, notes: string[] = []) => json({ ok: false, error: code, notes });

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") || "";
  CORS = { ...CORS, "Access-Control-Allow-Origin": ALLOWED.some((re) => re.test(origin)) ? origin : "https://scraper.veross.com.br" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return fail("METHOD_NOT_ALLOWED");

  const token = await getApifyToken();
  if (!token) { console.log("count-leads: APIFY_TOKEN ausente"); return fail("UNAVAILABLE"); }

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }
  const form = (body.form || {}) as Record<string, unknown>;
  const { input, notes } = toActorInput(form, { countOnly: true });
  if (!hasSearchFilter(input)) return fail("NO_FILTER", notes);

  const auth = { Authorization: `Bearer ${token}` };
  try {
    const r = await fetch(`${API}/acts/${ACTOR_ID}/runs?waitForFinish=60`, {
      method: "POST", headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify(input),
    });
    if (!r.ok) { const t = (await r.text()).slice(0, 300); console.log("count-leads: erro na fonte", r.status, t); return fail("UNAVAILABLE", notes); }
    let run = (await r.json()).data;
    if (run.status === "RUNNING" || run.status === "READY") {
      const r2 = await fetch(`${API}/actor-runs/${run.id}?waitForFinish=45`, { headers: auth });
      run = (await r2.json()).data;
    }
    if (run.status !== "SUCCEEDED") { console.log("count-leads: run", run.id, run.status); return fail("UNAVAILABLE", notes); }

    let count: number | null = null;
    let actorError = "";
    const d = await fetch(`${API}/datasets/${run.defaultDatasetId}/items?limit=3&clean=true`, { headers: auth });
    if (d.ok) { for (const it of await d.json()) { count = findCount(it); if (it?.error) actorError = String(it.error); if (count !== null) break; } }
    if (count === null && actorError) { console.log("count-leads: actor recusou", actorError); return fail("UNAVAILABLE", notes); }
    if (count === null) {
      const s = await fetch(`${API}/key-value-stores/${run.defaultKeyValueStoreId}/records/LAST_RUN_SUMMARY`, { headers: auth });
      if (s.ok) count = findCount(await s.json());
    }
    if (count === null) { console.log("count-leads: contagem não encontrada", run.id); return fail("UNAVAILABLE", notes); }
    return json({ ok: true, count, notes });
  } catch (e) {
    console.log("count-leads: exceção", String(e));
    return fail("UNAVAILABLE", notes);
  }
});
