import { ArrowDown, ClipboardPlus, Search, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import PatientQueue from './PatientQueue.jsx'
import PatientRegistration from './PatientRegistration.jsx'

function ReceptionView({ patients, onRegister, onOpenHistory }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showAllPatients, setShowAllPatients] = useState(false)
  const waitingPatients = patients.filter((patient) => patient.status === 'Waiting')
  const patientCounts = {
    All: patients.length,
    Waiting: waitingPatients.length,
    Completed: patients.filter((patient) => patient.status === 'Completed').length,
  }
  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase()
    const phoneQuery = query.replace(/\D/g, '')
    return patients.filter(
      (patient) => {
        const matchesSearch =
          !query ||
          patient.name.toLowerCase().includes(query) ||
          (phoneQuery.length > 0 && patient.phone.replace(/\D/g, '').includes(phoneQuery))
        return matchesSearch && (statusFilter === 'All' || patient.status === statusFilter)
      },
    )
  }, [patients, search, statusFilter])
  const isRecentPreview = !search.trim() && statusFilter === 'All' && !showAllPatients
  const visiblePatients = isRecentPreview ? filteredPatients.slice(0, 5) : filteredPatients

  return (
    <div className="reception-view">
      <section className="reception-intro">
        <div className="reception-intro-copy">
          <div className="reception-intro-icon">
            <ClipboardPlus size={19} />
          </div>
          <div>
            <p className="reception-kicker">FRONT DESK</p>
            <h2>Keep every visit moving</h2>
            <p>Register walk-ins, follow the waiting queue, and find patient records.</p>
          </div>
        </div>
        <div className="reception-intro-actions">
          <div className="reception-queue-summary" role="status">
            <span className="status-dot" />
            <strong>{waitingPatients.length}</strong>
            <span>{waitingPatients.length === 1 ? 'patient waiting' : 'patients waiting'}</span>
          </div>
          <a className="reception-register-link" href="#patient-registration">
            Register walk-in <ArrowDown size={14} />
          </a>
        </div>
      </section>

      <div className="content-grid reception-content-grid">
        <PatientRegistration onRegister={onRegister} />
        <div className="right-column">
          <PatientQueue
            patients={waitingPatients}
            actionLabel="History"
            onHistory={onOpenHistory}
          />

          <section className="panel reception-directory">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <div className="panel-heading-icon">
                  <UsersRound size={16} />
                </div>
                <div>
                  <h2 className="panel-title">Patient directory</h2>
                  <p className="panel-caption">Search by patient name or phone number</p>
                </div>
              </div>
              <label className="search-wrap">
                <Search size={14} />
                <input
                  className="search-input"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search patients"
                  aria-label="Search patients by name or phone"
                />
              </label>
            </div>

            <div className="directory-toolbar">
              <div className="directory-filters" role="group" aria-label="Filter patients by status">
                {['All', 'Waiting', 'Completed'].map((status) => (
                  <button
                    className={`directory-filter ${statusFilter === status ? 'active' : ''}`}
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(status)
                      setShowAllPatients(false)
                    }}
                    aria-pressed={statusFilter === status}
                  >
                    {status}
                    <span>{patientCounts[status]}</span>
                  </button>
                ))}
              </div>
              <span className="directory-result-count">
                {filteredPatients.length} {filteredPatients.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {filteredPatients.length === 0 ? (
              <div className="empty-state">
                <Search size={20} />
                <strong>No matching patients</strong>
                <span>Try a different name, phone number, or status filter.</span>
              </div>
            ) : (
              <>
                <div className="directory-list">
                  {visiblePatients.map((patient) => (
                    <div className="directory-row" key={patient.id}>
                      <div className="directory-patient">
                        <span className="directory-avatar" aria-hidden="true">
                          {patient.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <div className="patient-name">{patient.name}</div>
                          <div className="patient-meta">
                            {patient.age} yrs · {patient.gender}
                          </div>
                        </div>
                      </div>
                      <div className="directory-phone">{patient.phone}</div>
                      <span className={`status-pill ${patient.status === 'Completed' ? 'completed' : ''}`}>
                        <span className="status-dot" />
                        {patient.status}
                      </span>
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => onOpenHistory(patient.id)}
                        aria-label={`Open ${patient.name}'s history`}
                      >
                        History
                      </button>
                    </div>
                  ))}
                </div>
                {isRecentPreview && filteredPatients.length > 5 && (
                  <button
                    className="directory-expand"
                    type="button"
                    onClick={() => setShowAllPatients(true)}
                  >
                    View all {filteredPatients.length} patients
                  </button>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default ReceptionView
