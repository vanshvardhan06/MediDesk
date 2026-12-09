import { useState } from 'react'
import { ClipboardPlus, UserRoundPlus } from 'lucide-react'
import VitalsForm from './VitalsForm.jsx'

const emptyForm = {
  name: '',
  age: '',
  gender: '',
  phone: '',
  symptoms: '',
  allergy: '',
  vitals: {
    bp: '',
    pulse: '',
    temperature: '',
    spo2: '',
    weight: '',
  },
}

function PatientRegistration({ onRegister }) {
  const [form, setForm] = useState(emptyForm)

  function updateField(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  function updateVital(key, value) {
    setForm((currentForm) => ({
      ...currentForm,
      vitals: { ...currentForm.vitals, [key]: value },
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onRegister({
      ...form,
      name: form.name.trim(),
      age: Number(form.age),
      phone: form.phone.replace(/\D/g, ''),
      symptoms: form.symptoms.trim(),
      allergy: form.allergy.trim() || 'Not recorded',
    })
    setForm(emptyForm)
  }

  return (
    <section className="panel reception-registration-panel" id="patient-registration">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <div className="panel-heading-icon">
            <UserRoundPlus size={16} />
          </div>
          <div>
            <h2 className="panel-title">New walk-in patient</h2>
            <p className="panel-caption">Register a patient and add them to the queue</p>
          </div>
        </div>
      </div>

      <form className="panel-body" onSubmit={handleSubmit}>
        <div className="field-grid">
          <label className="field full">
            <span className="field-label">
              Patient name <span className="required">*</span>
            </span>
            <input
              className="input"
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Enter full name"
              autoComplete="name"
              maxLength={80}
              required
            />
          </label>

          <label className="field">
            <span className="field-label">
              Age <span className="required">*</span>
            </span>
            <input
              className="input"
              type="number"
              name="age"
              min="1"
              max="120"
              value={form.age}
              onChange={updateField}
              placeholder="e.g. 32"
              required
            />
          </label>

          <label className="field">
            <span className="field-label">
              Gender <span className="required">*</span>
            </span>
            <select className="select" name="gender" value={form.gender} onChange={updateField} required>
              <option value="">Select</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>

          <label className="field full">
            <span className="field-label">
              Phone number <span className="required">*</span>
            </span>
            <input
              className="input"
              type="tel"
              name="phone"
              value={form.phone}
              onChange={(event) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  phone: event.target.value.replace(/\D/g, '').slice(0, 15),
                }))
              }
              placeholder="10-digit mobile number"
              autoComplete="tel"
              inputMode="tel"
              pattern="[0-9]{7,15}"
              maxLength={15}
              title="Enter a valid phone number with at least 7 digits"
              required
            />
          </label>

          <label className="field full">
            <span className="field-label">
              Symptoms / reason for visit <span className="required">*</span>
            </span>
            <textarea
              className="textarea"
              name="symptoms"
              value={form.symptoms}
              onChange={updateField}
              placeholder="Briefly record the patient's stated concern"
              rows="2"
              maxLength={500}
              required
            />
          </label>

          <label className="field full">
            <span className="field-label">Allergies</span>
            <input
              className="input"
              name="allergy"
              value={form.allergy}
              onChange={updateField}
              placeholder="Record known allergies or leave blank"
              maxLength={200}
            />
          </label>
        </div>

        <div className="section-divider" />
        <div className="subsection-heading">
          <span>Record vitals</span>
          <span className="optional-label">Optional</span>
        </div>
        <VitalsForm values={form.vitals} onChange={updateVital} />

        <div className="form-submit-row">
          <span className="form-hint">A unique queue token is generated automatically.</span>
          <button className="primary-button" type="submit">
            <ClipboardPlus size={14} />
            Register patient
          </button>
        </div>
      </form>
    </section>
  )
}

export default PatientRegistration
