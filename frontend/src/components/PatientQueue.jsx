import { ArrowRight, UserRound } from 'lucide-react'

function PatientQueue({ patients, selectedId, actionLabel = 'History', onSelect, onHistory }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <div className="panel-heading-icon">
            <UserRound size={16} />
          </div>
          <div>
            <h2 className="panel-title">Waiting queue</h2>
            <p className="panel-caption">{patients.length} patient{patients.length === 1 ? '' : 's'} waiting</p>
          </div>
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="empty-state">
          <UserRound size={22} />
          <strong>Queue is clear</strong>
          <span>New registrations will appear here.</span>
        </div>
      ) : (
        <div className="queue-list">
          {patients.map((patient) => (
            <article
              className={`queue-item ${selectedId === patient.id ? 'selected' : ''}`}
              key={patient.id}
            >
              <div className="token-box">{patient.token.split('-').slice(-1)[0]}</div>
              <div>
                <div className="patient-name">{patient.name}</div>
                <div className="patient-meta">
                  {patient.age} yrs · {patient.gender} · {patient.symptoms}
                </div>
              </div>
              <div className="queue-actions">
                {onHistory ? (
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => onHistory(patient.id)}
                    aria-label={`View ${patient.name}'s history`}
                  >
                    {actionLabel}
                  </button>
                ) : (
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => onSelect(patient.id)}
                    aria-pressed={selectedId === patient.id}
                  >
                    {selectedId === patient.id ? 'Selected' : 'Open'}
                    <ArrowRight size={12} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default PatientQueue
