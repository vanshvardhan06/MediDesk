import { CalendarCheck2, CheckCircle2, Users, UserRoundPlus } from 'lucide-react'

const cardDefinitions = [
  {
    key: 'total',
    label: 'Total patients',
    icon: Users,
    tone: 'teal',
    value: 'totalPatients',
  },
  {
    key: 'waiting',
    
    label: 'Waiting patients',
    icon: CalendarCheck2,
    tone: 'gold',
    value: 'waitingPatients',
  },
  {
    key: 'completed',
    label: 'Completed consultations',
    icon: CheckCircle2,
    tone: 'green',
    value: 'completedConsultations',
  },
  {
    key: 'today',
    label: "Today's registrations",
    icon: UserRoundPlus,
    tone: 'blue',
    value: 'todayRegistrations',
  },
]

function DashboardCards({
  totalPatients,
  waitingPatients,
  completedConsultations,
  todayRegistrations,
  showRegistrationCount = true,
}) {
  const values = {
    totalPatients,
    waitingPatients,
    completedConsultations,
    todayRegistrations,
  }

  return (
    <section className="dashboard-cards" aria-label="Clinic statistics">
      {cardDefinitions
        .filter((card) => showRegistrationCount || card.key !== 'today')
        .map(({ key, label, icon: Icon, tone, value }) => (
          <article className="metric-card" key={key}>
            <div className={`metric-icon ${tone}`}>
              <Icon size={19} />
            </div>
            <div>
              <div className="metric-label">{label}</div>
              <div className="metric-value">{values[value]}</div>
            </div>
          </article>
        ))}
    </section>
  )
}

export default DashboardCards
