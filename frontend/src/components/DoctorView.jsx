import { AlertTriangle, FileText, HeartPulse, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import PatientQueue from './PatientQueue.jsx'

const vitalLabels = [
  ['bp', 'BP', 'mmHg'],
  ['pulse', 'Pulse', 'bpm'],
  ['temperature', 'Temp', '°C'],
  ['spo2', 'SpO₂', '%'],
  ['weight', 'Weight', 'kg'],
]

function DoctorView({ patients, onCompleteConsultation, onOpenHistory }) {
  const waitingPatients = patients.filter((patient) => patient.status === 'Waiting')
  const [selectedId, setSelectedId] = useState(waitingPatients[0]?.id ?? null)
  const [diagnosis, setDiagnosis] = useState('')
  const [prescription, setPrescription] = useState('')
  const selectedPatient =
    waitingPatients.find((patient) => patient.id === selectedId) ?? waitingPatients[0]

  function selectPatient(patientId) {
    setSelectedId(patientId)
    setDiagnosis('')
    setPrescription('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!selectedPatient) return

    onCompleteConsultation(selectedPatient.id, {
      notes: '',
      diagnosis: diagnosis.trim(),
      prescription: prescription.trim(),
    })
    setDiagnosis('')
    setPrescription('')
    const nextPatient = waitingPatients.find((patient) => patient.id !== selectedPatient.id)
    setSelectedId(nextPatient?.id ?? null)
  }

  return (
    <div className="doctor-layout">
      <div className="right-column">
        <PatientQueue
          patients={waitingPatients}
          selectedId={selectedPatient?.id ?? null}
          onSelect={selectPatient}
        />
        {selectedPatient && (
          <button
            className="secondary-button"
            type="button"
            onClick={() => onOpenHistory(selectedPatient.id)}
          >
            <FileText size={13} />
            View full patient history
          </button>
        )}
      </div>

      {selectedPatient ? (
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <div className="panel-heading-icon">
                <Stethoscope size={16} />
              </div>
              <div>
                <h2 className="panel-title">Consultation</h2>
                <p className="panel-caption">Review details, document findings and complete visit</p>
              </div>
            </div>
            <span className="status-pill">
              <span className="status-dot" />
              {selectedPatient.token}
            </span>
          </div>

          <form className="panel-body doctor-detail" onSubmit={handleSubmit}>
            <div className="patient-summary">
              <div className="avatar">{selectedPatient.name.slice(0, 1).toUpperCase()}</div>
              <div>
                <div className="summary-title">{selectedPatient.name}</div>
                <div className="summary-subtitle">
                  {selectedPatient.age} years · {selectedPatient.gender} · {selectedPatient.phone}
                </div>
              </div>
            </div>

            <div className={`allergy-alert ${/none|not recorded/i.test(selectedPatient.allergy) ? 'safe' : ''}`}>
              <AlertTriangle size={16} />
              <div>
                <strong>Allergies</strong>
                <span>{selectedPatient.allergy || 'Not recorded'}</span>
              </div>
            </div>

            <div className="detail-block">
              <h3>Reason for visit</h3>
              <p>{selectedPatient.symptoms}</p>
            </div>

            <div className="detail-block">
              <h3>
                <HeartPulse size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                Recorded vitals
              </h3>
              <div className="vitals-readout">
                {vitalLabels.map(([key, label, unit]) => (
                  <div className="vital-readout-item" key={key}>
                    <div className="vital-readout-value">
                      {selectedPatient.vitals?.[key] || '—'}
                      {selectedPatient.vitals?.[key] ? ` ${unit}` : ''}
                    </div>
                    <div className="vital-readout-label">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <label className="field">
              <span className="field-label">
                Diagnosis <span className="required">*</span>
              </span>
              <input
                className="input"
                value={diagnosis}
                onChange={(event) => setDiagnosis(event.target.value)}
                placeholder="Enter clinician's diagnosis"
                maxLength={300}
                required
              />
            </label>

            <label className="field">
              <span className="field-label">Prescription / instructions</span>
              <textarea
                className="textarea"
                value={prescription}
                onChange={(event) => setPrescription(event.target.value)}
                placeholder="Add clinician-entered prescription or instructions (optional)"
                rows="2"
                maxLength={1000}
              />
            </label>

            <div className="form-submit-row">
              <span className="form-hint">Only clinician-entered details are saved.</span>
              <button className="primary-button" type="submit">
                <Stethoscope size={14} />
                Complete consultation
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="panel">
          <div className="empty-state">
            <HeartPulse size={25} />
            <strong>No patients waiting</strong>
            <span>New patients registered at reception will appear in this workspace.</span>
          </div>
        </section>
      )}
    </div>
  )
}

export default DoctorView
