import { useState } from "react";
import { initialVitals } from "../data/mockData.js";

export default function ReceptionView({ queue, onRegister, busy }) {
  const [form, setForm] = useState({ name: "", phone: "", allergies: "", ...initialVitals });

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    const patient = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      allergies: form.allergies.split(",").map((item) => item.trim()).filter(Boolean),
      vitals: {
        bloodPressure: form.bloodPressure,
        pulse: form.pulse,
        temperature: form.temperature,
        weight: form.weight,
      },
    };
    const registered = await onRegister(patient);
    if (registered) setForm({ name: "", phone: "", allergies: "", ...initialVitals });
  }

  return (
    <section className="panel">
      <h2 className="mb-1 text-lg font-bold">Walk-in registration</h2>
      <p className="mb-5 text-sm text-slate-500">Register a patient and add them to today&apos;s queue.</p>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
        <input className="field" name="name" value={form.name} onChange={update} placeholder="Patient name" required />
        <input className="field" name="phone" value={form.phone} onChange={update} placeholder="Phone number" required />
        <input className="field sm:col-span-2" name="allergies" value={form.allergies} onChange={update} placeholder="Allergies (comma separated)" />
        <input className="field" name="bloodPressure" value={form.bloodPressure} onChange={update} placeholder="Blood pressure (e.g. 120/80)" />
        <input className="field" name="pulse" value={form.pulse} onChange={update} placeholder="Pulse (bpm)" inputMode="numeric" />
        <input className="field" name="temperature" value={form.temperature} onChange={update} placeholder="Temperature (°C)" inputMode="decimal" />
        <input className="field" name="weight" value={form.weight} onChange={update} placeholder="Weight (kg)" inputMode="decimal" />
        <button className="rounded-lg bg-[#007C9E] px-4 py-2.5 font-semibold text-white hover:bg-[#006b88] disabled:opacity-60 sm:col-span-2" disabled={busy}>
          {busy ? "Registering…" : "Register patient"}
        </button>
      </form>

      <div className="mt-7 border-t border-slate-100 pt-5">
        <h3 className="mb-3 font-semibold">Live token queue</h3>
        {queue.length === 0 ? <p className="text-sm text-slate-500">No patients waiting.</p> : (
          <ol className="space-y-2">
            {queue.map((visit) => (
              <li className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm" key={visit.id}>
                <span><strong className="mr-3 text-[#007C9E]">#{visit.token}</strong>{visit.name}</span>
                <span className="text-slate-500">{visit.status}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
