import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowLeft, ClipboardCopy, FileText, Search, ShieldCheck } from 'lucide-react'

function formatVisitDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function PatientHistoryPanel({ patients, initialPatientId, backLabel = 'Back', onBack, onWritePrescription }) {
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(initialPatientId)
  const [draftPrescription, setDraftPrescription] = useState('')
  const matches = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return patients
    const digits = query.replace(/\D/g, '')
    return patients.filter(
      (patient) =>
        patient.name.toLowerCase().includes(normalizedQuery) ||
        (digits.length > 0 && patient.phone.replace(/\D/g, '').includes(digits)),
    )
  }, [patients, query])
  const selectedPatient = patients.find((patient) => patient.id === selectedId)

  function choosePatient(patientId) {
    setSelectedId(patientId)
    setDraftPrescription('')
  }

  function makePrescriptionDraft(prescription) {
    setDraftPrescription(prescription)
  }

  return (
    <div className="history-layout">
      <section className="panel">
        <div className="panel-header">
          <div className="panel-title-wrap">
            <div className="panel-heading-icon">
              <Search size={15} />
            </div>
            <div>
              <h2 className="panel-title">Find a patient</h2>
              <p className="panel-caption">Search by name or phone number</p>
            </div>
          </div>
        </div>
        <div className="panel-body">
          <label className="search-wrap" style={{ width: '100%' }}>
            <Search size={14} />
            <input
              className="search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Patient name or phone"
              aria-label="Search patient history by name or phone"
            />
          </label>
          <div className="history-search-list">
            {matches.map((patient) => (
              <button
                className={`history-patient-button ${selectedId === patient.id ? 'selected' : ''}`}
                key={patient.id}
                type="button"
                onClick={() => choosePatient(patient.id)}
              >
                <span className="avatar">{patient.name.slice(0, 1).toUpperCase()}</span>
                <span>
                  <span className="patient-name">{patient.name}</span>
                  <span className="patient-meta">{patient.phone}</span>
                </span>
              </button>
            ))}
            {matches.length === 0 && (
              <div className="empty-state">
                <Search size={20} />
                <strong>No patient found</strong>
                <span>Check the spelling or phone number.</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {selectedPatient ? (
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title-wrap">
              <div className="panel-heading-icon">
                <FileText size={15} />
              </div>
              <div>
                <h2 className="panel-title">Patient record</h2>
                <p className="panel-caption">Profile and previous consultation history</p>
              </div>
            </div>
            <div className="history-profile-actions">
              {onWritePrescription && (
                <button className="primary-button" type="button" onClick={() => onWritePrescription(selectedPatient.id)}>
                  Write Prescription
                </button>
              )}
              <button className="secondary-button" type="button" onClick={onBack}>
                <ArrowLeft size={12} />
                {backLabel}
              </button>
            </div>
          </div>

          <div className="panel-body history-detail">
            <div className="history-profile">
              <div className="history-profile-main">
                <div className="avatar">{selectedPatient.name.slice(0, 1).toUpperCase()}</div>
                <div>
                  <div className="summary-title">{selectedPatient.name}</div>
                  <div className="summary-subtitle">
                    {selectedPatient.age} years · {selectedPatient.gender}
                  </div>
                  <div className="history-profile-meta">{selectedPatient.phone}</div>
                </div>
              </div>
              <span className="status-pill">
                <span className="status-dot" />
                {selectedPatient.token}
              </span>
            </div>

            <div className={`allergy-banner ${/none|not recorded/i.test(selectedPatient.allergy) ? 'safe' : ''}`}>
              {/none|not recorded/i.test(selectedPatient.allergy) ? (
                <ShieldCheck size={17} />
              ) : (
                <AlertTriangle size={17} />
              )}
              <strong>Allergy information</strong>
              <span>{selectedPatient.allergy || 'Not recorded'}</span>
            </div>

            <div className="detail-block">
              <h3>Most recent visit details</h3>
              <p>{selectedPatient.symptoms}</p>
              <div className="patient-meta" style={{ marginTop: 6 }}>
                Registered {formatVisitDate(selectedPatient.createdAt)} · Token {selectedPatient.token}
              </div>
            </div>

            <div>
              <div className="subsection-heading">
                <span>Previous visits</span>
                <span className="optional-label">
                  {(selectedPatient.consultations ?? []).length} record
                  {(selectedPatient.consultations ?? []).length === 1 ? '' : 's'}
                </span>
              </div>
              {(selectedPatient.consultations ?? []).length > 0 ? (
                <div className="visit-list">
                  {[...(selectedPatient.consultations ?? [])].reverse().map((visit, index) => (
                    <article className="visit-card" key={`${visit.date}-${index}`}>
                      <div className="visit-card-header">
                        <span className="visit-date">{formatVisitDate(visit.date)}</span>
                        <span className="status-pill completed">
                          <span className="status-dot" />
                          Completed
                        </span>
                      </div>
                      <div className="visit-diagnosis">{visit.diagnosis || 'No diagnosis recorded'}</div>
                      <p className="visit-notes">{visit.notes || 'No consultation notes recorded.'}</p>
                      {visit.prescription && !visit.prescriptionDetails && (
                        <div className="prescription-box">
                          <div>
                            <div className="field-label">Previous prescription / instructions</div>
                            <div className="prescription-copy">{visit.prescription}</div>
                          </div>
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => makePrescriptionDraft(visit.prescription)}
                          >
                            <ClipboardCopy size={12} />
                            Draft
                          </button>
                        </div>
                      )}
                      {visit.prescriptionDetails?.medicines?.length > 0 && (
                        <div className="history-prescription-details">
                          <strong>Prescribed medicines</strong>
                          {visit.prescriptionDetails.medicines.map((medicine, medicineIndex) => (
                            <div className="history-medicine-row" key={`${medicine.name}-${medicineIndex}`}>
                              <span>{medicine.name} · {medicine.dosage}</span>
                              <span>{medicine.frequency} · {medicine.duration} · {medicine.instructions}</span>
                            </div>
                          ))}
                          {visit.prescriptionDetails.advice && <p>Advice: {visit.prescriptionDetails.advice}</p>}
                          {visit.prescriptionDetails.followUpDate && (
                            <p>Follow-up: {formatVisitDate(visit.prescriptionDetails.followUpDate)}</p>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state" style={{ border: '1px dashed #e2e9eb', borderRadius: 9 }}>
                  <FileText size={20} />
                  <strong>No previous consultations</strong>
                  <span>Completed visits will be listed here.</span>
                </div>
              )}
            </div>

            {draftPrescription && (
              <div className="draft-card">
                <div className="subsection-heading" style={{ marginBottom: 0 }}>
                  <span>Prescription draft</span>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => setDraftPrescription('')}
                  >
                    Clear draft
                  </button>
                </div>
                <textarea
                  className="textarea"
                  value={draftPrescription}
                  onChange={(event) => setDraftPrescription(event.target.value)}
                  aria-label="Editable prescription draft"
                  rows="3"
                />
                <div className="draft-notice">
                  <AlertTriangle size={12} />
                  Draft only. Review and confirm with a clinician before use.
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="panel">
          <div className="empty-state">
            <FileText size={24} />
            <strong>Select a patient record</strong>
            <span>Search for a patient to view their profile and previous visits.</span>
          </div>
        </section>
      )}
    </div>
  )
}

export default PatientHistoryPanel
