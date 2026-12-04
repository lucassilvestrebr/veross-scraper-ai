// Edge Function: count-leads
// Recebe os filtros do formulário, traduz para o actor da Apify e roda em modo
// "só contar" (sem extrair e sem custo de leads). Devolve a estimativa.
import { ACTOR_ID, toActorInput } from "./mapping.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);

  const token = Deno.env.get("APIFY_TOKEN");
  if (!token) { console.log("count-leads: APIFY_TOKEN ausente"); return json({ ok: false, error: "NOT_CONFIGURED" }); }

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }
  const form = (body.form || {}) as Record<string, unknown>;
  const { input, notes } = toActorInput(form, { countOnly: true });

  const auth = { Authorization: `Bearer ${token}` };
  try {
    // Inicia o run e espera até 60s
    const r = await fetch(`${API}/acts/${ACTOR_ID}/runs?waitForFinish=60`, {
      method: "POST", headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify(input),
    });
    if (!r.ok) { const t = (await r.text()).slice(0, 300); console.log("count-leads: apify erro", r.status, t); return json({ ok: false, error: "APIFY_ERROR", status: r.status, detail: t, input, notes }); }
    let run = (await r.json()).data;
    if (run.status === "RUNNING" || run.status === "READY") {
      const r2 = await fetch(`${API}/actor-runs/${run.id}?waitForFinish=45`, { headers: auth });
      run = (await r2.json()).data;
    }
    if (run.status !== "SUCCEEDED") { console.log("count-leads: run", run.id, run.status); return json({ ok: false, error: "RUN_" + run.status, input, notes }); }

    // 1) resumo do run  2) primeiro item do dataset  3) OUTPUT
    let count: number | null = null;
    const s = await fetch(`${API}/key-value-stores/${run.defaultKeyValueStoreId}/records/LAST_RUN_SUMMARY`, { headers: auth });
    if (s.ok) count = findCount(await s.json());
    if (count === null) {
      const d = await fetch(`${API}/datasets/${run.defaultDatasetId}/items?limit=3&clean=true`, { headers: auth });
      if (d.ok) { for (const it of await d.json()) { count = findCount(it); if (count !== null) break; } }
    }
    if (count === null) {
      const o = await fetch(`${API}/key-value-stores/${run.defaultKeyValueStoreId}/records/OUTPUT`, { headers: auth });
      if (o.ok) count = findCount(await o.json().catch(() => null));
    }
    if (count === null) { console.log("count-leads: contagem não encontrada", run.id); return json({ ok: false, error: "COUNT_NOT_FOUND", runId: run.id, input, notes }); }
    return json({ ok: true, count, runId: run.id, input, notes });
  } catch (e) {
    console.log("count-leads: exceção", String(e));
    return json({ ok: false, error: "EXCEPTION", detail: String(e).slice(0, 300), input, notes });
  }
});
