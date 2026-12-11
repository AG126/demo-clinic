import { useState } from "react";
import "./index.css";
const MEDS = ["Paracetamol 500mg","Amoxicillin 500mg","Azithromycin 500mg","Cetirizine 10mg","Pantoprazole 40mg","Metformin 500mg","Amlodipine 5mg","Ibuprofen 400mg","ORS Sachet","Vitamin D3 60000 IU"];
const FREQ = ["1-0-1","1-1-1","0-0-1","1-0-0","SOS"];
const clinic = { name: "Dr. A. Patil’s Clinic", info: "MBBS, MD · Reg. No. MH-12345", addr: "Station Road, Gadhinglaj" };
const seed = [
  { id: 1, name: "Ramesh Kulkarni", age: 45, phone: "9876543210", allergy: "Penicillin" },
  { id: 2, name: "Sunita Jadhav", age: 32, phone: "9823456789", allergy: "None" },
  { id: 3, name: "Aarav Shinde", age: 8, phone: "9765432101", allergy: "None" },
];
const today = () => new Date().toLocaleDateString("en-IN");

function rxText(p, rx) {
  const lines = rx.meds.filter(m => m.name).map((m, i) => `${i + 1}. ${m.name} – ${m.freq} for ${m.days} days`);
  return `*${clinic.name}*\n${clinic.info}\n\nDate: ${rx.date}\nPatient: ${p.name} (${p.age} yrs)\n\n*Prescription*\n${lines.join("\n")}\n\nAdvice: ${rx.notes || "-"}${rx.fee ? `\n\nConsultation fee: ₹${rx.fee}` : ""}\n\nGet well soon!`;
}
const waLink = (p, rx) => `https://wa.me/91${p.phone}?text=${encodeURIComponent(rxText(p, rx))}`;

function Patients({ patients, setPatients, openRx }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState({ name: "", age: "", phone: "", allergy: "" });
  const add = () => {
    if (!f.name || !f.phone) return;
    setPatients([{ ...f, id: Date.now(), allergy: f.allergy || "None" }, ...patients]);
    setF({ name: "", age: "", phone: "", allergy: "" });
  };
  const list = patients.filter(p => (p.name + p.phone).toLowerCase().includes(q.toLowerCase()));
  const set = k => e => setF({ ...f, [k]: e.target.value });
  return (<div>
    <div className="card"><h2>Add patient</h2>
      <div className="grid">
        <div><label>Name</label><input value={f.name} onChange={set("name")} /></div>
        <div><label>Age</label><input type="number" value={f.age} onChange={set("age")} /></div>
        <div><label>WhatsApp number</label><input value={f.phone} onChange={set("phone")} placeholder="10 digits" /></div>
        <div><label>Allergies</label><input value={f.allergy} onChange={set("allergy")} /></div>
      </div>
      <button className="primary" onClick={add}>Save patient</button>
    </div>
    <div className="card"><h2>Patients ({list.length})</h2>
      <input placeholder="Search by name or phone" value={q} onChange={e => setQ(e.target.value)} />
      {list.map(p => (<div className="row" key={p.id}>
        <div><strong>{p.name}</strong> <span className="sub">{p.age} yrs · {p.phone}</span><br /><span className="tag">Allergy: {p.allergy}</span></div>
        <button onClick={() => openRx(p.id)}>Write Rx</button>
      </div>))}
    </div>
  </div>);
}

function Compose({ patients, pid, setPid, onSave }) {
  const blank = { name: "", freq: "1-0-1", days: 5 };
  const [meds, setMeds] = useState([{ ...blank }]);
  const [notes, setNotes] = useState("");
  const [fee, setFee] = useState("");
  const p = patients.find(x => x.id === Number(pid));
  const upd = (i, k, v) => setMeds(meds.map((m, j) => j === i ? { ...m, [k]: v } : m));
  const save = () => {
    if (!p || !meds.some(m => m.name)) return;
    onSave({ id: Date.now(), pid: p.id, date: today(), meds, notes, fee });
    setMeds([{ ...blank }]); setNotes(""); setFee("");
  };
  return (<div className="card"><h2>New prescription</h2>
    <label>Patient</label>
    <select value={pid} onChange={e => setPid(e.target.value)} style={{ marginBottom: 10 }}>
      <option value="">Select patient…</option>
      {patients.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
    </select>
    {p && p.allergy !== "None" && <p className="note">⚠️ Allergy on record: <strong>{p.allergy}</strong></p>}
    <datalist id="meds">{MEDS.map(m => <option key={m} value={m} />)}</datalist>
    {meds.map((m, i) => (<div className="med" key={i}>
      <input list="meds" placeholder="Medicine" value={m.name} onChange={e => upd(i, "name", e.target.value)} />
      <select value={m.freq} onChange={e => upd(i, "freq", e.target.value)}>{FREQ.map(x => <option key={x}>{x}</option>)}</select>
      <input type="number" min="1" value={m.days} onChange={e => upd(i, "days", e.target.value)} />
      <span className="note" style={{ alignSelf: "center" }}>days</span>
      <button onClick={() => setMeds(meds.filter((_, j) => j !== i))}>✕</button>
    </div>))}
    <button onClick={() => setMeds([...meds, { ...blank }])}>+ Add medicine</button>
    <div style={{ marginTop: 10 }}><label>Advice / notes</label>
      <textarea rows="2" value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Drink plenty of water, review after 5 days" /></div>
    <div style={{ marginTop: 10, maxWidth: 260 }}><label>Doctor’s fee (₹) – optional</label>
      <input type="number" min="0" value={fee} onChange={e => setFee(e.target.value)} placeholder="Leave empty to skip" /></div>
    <div className="actions"><button className="primary" onClick={save}>Save prescription</button></div>
  </div>);
}

function RxCard({ p, rx }) {
  return (<div className="rx">
    <h3>{clinic.name}</h3><div className="sub">{clinic.info} · {clinic.addr}</div>
    <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "10px 0" }} />
    <div><strong>{p.name}</strong> <span className="sub">{p.age} yrs · {rx.date}</span></div>
    <ol>{rx.meds.filter(m => m.name).map((m, i) => <li key={i}>{m.name} — {m.freq} for {m.days} days</li>)}</ol>
    {rx.notes && <div className="sub">Advice: {rx.notes}</div>}
    {rx.fee ? <div style={{ marginTop: 6 }}><strong>Consultation fee: ₹{rx.fee}</strong></div> : null}
    <div className="actions"><a className="btn wa" href={waLink(p, rx)} target="_blank" rel="noopener">Send on WhatsApp</a></div>
  </div>);
}

function History({ patients, rxs }) {
  return (<div className="card"><h2>Prescription history ({rxs.length})</h2>
    {rxs.length === 0 && <p className="sub">No prescriptions yet. Write one from the Prescribe tab.</p>}
    {[...rxs].reverse().map(rx => {
      const p = patients.find(x => x.id === rx.pid); if (!p) return null;
      return <div key={rx.id} style={{ marginBottom: 12 }}><RxCard p={p} rx={rx} /></div>;
    })}
  </div>);
}

function useStored(key, init) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  const set = x => { setV(x); try { localStorage.setItem(key, JSON.stringify(x)); } catch {} };
  return [v, set];
}

function App() {
  const [tab, setTab] = useState("patients");
  const [patients, setPatients] = useStored("ce_patients", seed);
  const [rxs, setRxs] = useStored("ce_rxs", [{ id: 1, pid: 1, date: "02/12/2026", meds: [{ name: "Amlodipine 5mg", freq: "1-0-0", days: 30 }], notes: "Monitor BP weekly" }]);
  const [pid, setPid] = useState("");
  const [last, setLast] = useState(null);
  const openRx = id => { setPid(String(id)); setTab("rx"); };
  const save = rx => { setRxs([...rxs, rx]); setLast(rx); };
  const lastP = last && patients.find(x => x.id === last.pid);
  return (<div className="wrap">
    <header><div><h1>🩺 ClinicEase</h1><div className="sub">{clinic.name} · Demo with sample data</div></div>
      <span className="tag">{patients.length} patients · {rxs.length} prescriptions</span></header>
    <nav>
      {[["patients", "Patients"], ["rx", "Prescribe"], ["history", "History"]].map(([k, l]) =>
        <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
    </nav>
    {tab === "patients" && <Patients patients={patients} setPatients={setPatients} openRx={openRx} />}
    {tab === "rx" && <div><Compose patients={patients} pid={pid} setPid={setPid} onSave={save} />
      </div>}
    {lastP && <div className="overlay" onClick={() => setLast(null)}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Prescription saved ✓</h2>
        <p className="note" style={{ marginTop: 0 }}>It is saved in History. Send it to the patient on WhatsApp now:</p>
        <RxCard p={lastP} rx={last} />
        <div className="actions">
          <button onClick={() => { setLast(null); setTab("history"); }}>View history</button>
          <button onClick={() => setLast(null)}>Close</button>
        </div>
      </div>
    </div>}
    {tab === "history" && <History patients={patients} rxs={rxs} />}
    <p className="note">Data is saved in this browser (local storage) and stays after reload. Clearing browser data erases it. The real version stores records securely on a server with login.{" "}
      <button onClick={() => { if (window.confirm("Reset all data to sample data?")) { setPatients(seed); setRxs([]); setLast(null); } }}>Reset data</button></p>
  </div>);
}
export default App;
