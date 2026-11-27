import { useState } from "react";
import { runPathway } from "./agents.js";

const EMPTY = {
  field: "", country: "", years: 5, documents: "have",
  workAuthorization: "full", banking: "yes", goal: "local", languagesAndSkills: "",
};
const AGENTS = ["Credential Agent", "Compliance Agent", "Network Agent", "Orchestrator"];

export default function App() {
  const [p, setP] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");
  const [trace, setTrace] = useState([]);
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  async function run() {
    setBusy(true); setErr(""); setOut(null);
    setTrace(AGENTS.map((n) => ({ name: n, status: "running" })));
    try {
      const { result, trace } = await runPathway(p);
      setTrace(trace); setOut(result);
    } catch (e) {
      setErr("Could not generate the pathway. Check the API key and try again.");
      setTrace(AGENTS.map((n) => ({ name: n, status: "failed" })));
    } finally { setBusy(false); }
  }

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ color: "#9b1747" }}>Pathways: Skilled Refugee Talent Navigator</h1>
      <p>Do not enter names, ID numbers or contact details. Output is general guidance, not legal advice.</p>
      <Field label="Professional field" value={p.field} onChange={set("field")} />
      <Field label="Country where trained" value={p.country} onChange={set("country")} />
      <Field label="Years of experience" type="number" value={p.years} onChange={set("years")} />
      <Select label="Qualification documents" value={p.documents} onChange={set("documents")}
        options={[["have", "Original certificates available"], ["partial", "Some missing"], ["none", "None available"]]} />
      <Select label="Work authorization" value={p.workAuthorization} onChange={set("workAuthorization")}
        options={[["full", "Authorized"], ["pending", "Pending"], ["none", "Not yet authorized"]]} />
      <Select label="Bank or payment access" value={p.banking} onChange={set("banking")}
        options={[["yes", "Own account"], ["limited", "Limited"], ["no", "No access"]]} />
      <Select label="Target work" value={p.goal} onChange={set("goal")}
        options={[["local", "Local employment"], ["remote", "Remote"], ["fellow", "Fellowship"], ["recert", "Re-certification"]]} />
      <Field label="Languages and skills" value={p.languagesAndSkills} onChange={set("languagesAndSkills")} />
      <button onClick={run} disabled={busy} style={btn}>{busy ? "Agents working..." : "Run agents"}</button>

      {trace.length > 0 && (
        <section style={card}>
          <h2>Agent trace</h2>
          {trace.map((t) => (
            <div key={t.name}>{t.name}: <strong>{t.status}</strong>{t.ms ? ` (${t.ms} ms)` : ""}</div>
          ))}
        </section>
      )}
      {err && <p style={{ color: "#9b1747" }}>{err}</p>}
      {out && (
        <section style={card}>
          <h2>Your pathway</h2>
          <p>{out.summary}</p>
          {out.tracks.map((t) => (
            <div key={t.name}><h3>{t.name}</h3><ol>{t.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></div>
          ))}
          <h3>Next 7 days</h3>
          <ul>{out.next_7_days.map((s, i) => <li key={i}>{s}</li>)}</ul>
          <p style={{ fontSize: 12, color: "#666" }}>General guidance only. Verify with authorities and a qualified advisor.</p>
        </section>
      )}
    </main>
  );
}

function Field({ label, ...rest }) {
  return <label style={{ display: "block", marginTop: 10 }}>{label}<input {...rest} style={input} /></label>;
}
function Select({ label, options, ...rest }) {
  return (
    <label style={{ display: "block", marginTop: 10 }}>{label}
      <select {...rest} style={input}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );
}
const input = { display: "block", width: "100%", padding: 10, marginTop: 4, fontSize: 16, boxSizing: "border-box" };
const btn = { width: "100%", padding: 13, marginTop: 14, background: "#0f8b8d", color: "#fff", border: 0, borderRadius: 10, fontWeight: 600 };
const card = { border: "1px solid #e4e6ea", borderRadius: 12, padding: 16, marginTop: 14 };
