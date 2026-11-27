// Serverless route. The Gemini key stays on the server.
const MODEL = "gemini-2.5-flash";

async function callGemini(system, user) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1000 },
    }),
  });
  if (!res.ok) throw new Error("Gemini " + res.status);
  const data = await res.json();
  const text = data.candidates[0].content.parts.map((p) => p.text || "").join("");
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

const AGENT_SYSTEM = {
  credential: `Return ONLY JSON: {"verification_steps":[],"bridging_options":[],"evidence_to_gather":[]}. Focus on verifying foreign qualifications and fundable bridging steps.`,
  compliance: `Return ONLY JSON: {"work_authorization_path":"","banking_options":[],"documents_needed":[],"risks":[]}. State this is general information, not legal advice.`,
  network: `Return ONLY JSON: {"best_fit_roles":[{"title":"","match_pct":0,"why":""}],"outreach_plan":[],"programs_to_apply":[]}.`,
};
const ORCH_SYSTEM = `Return ONLY JSON: {"summary":"","readiness":{"credentials":0,"access":0,"market":0},"tracks":[{"name":"","sdgs":[],"steps":[]}],"next_7_days":[]}. Three tracks: Credential Recognition (SDG 4, 8), Legal & Financial Access (SDG 8, 10, 16), Local Experience & Networks (SDG 8, 10, 17). Merge the agent outputs into a practical, respectful pathway.`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const profile = JSON.stringify(req.body);
  const keys = ["credential", "compliance", "network"];
  const names = ["Credential Agent", "Compliance Agent", "Network Agent"];
  const timed = (fn) => { const t = Date.now(); return fn().then(v => ({ v, ms: Date.now() - t, ok: true }), () => ({ v: null, ms: Date.now() - t, ok: false })); };

  const results = await Promise.all(keys.map((k) => timed(() => callGemini(AGENT_SYSTEM[k], profile))));
  const trace = results.map((r, i) => ({ name: names[i], status: r.ok ? "done" : "failed", ms: r.ms }));
  const agentJson = Object.fromEntries(keys.map((k, i) => [k, results[i].v]));

  const orch = await timed(() => callGemini(ORCH_SYSTEM, JSON.stringify({ profile: req.body, agents: agentJson })));
  trace.push({ name: "Orchestrator", status: orch.ok ? "done" : "failed", ms: orch.ms });
  if (!orch.ok) return res.status(502).json({ error: "Orchestrator failed", trace });
  res.json({ result: orch.v, trace });
}
