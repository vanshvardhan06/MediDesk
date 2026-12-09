const vitalFields = [
  { key: 'bp', label: 'Blood pressure', unit: 'mmHg', placeholder: '120/80', type: 'text' },
  { key: 'pulse', label: 'Pulse', unit: 'bpm', placeholder: '72', type: 'number' },
  {
    key: 'temperature',
    label: 'Temperature',
    unit: '°C',
    placeholder: '36.8',
    type: 'number',
    step: '0.1',
  },
  { key: 'spo2', label: 'SpO₂', unit: '%', placeholder: '98', type: 'number' },
  { key: 'weight', label: 'Weight', unit: 'kg', placeholder: '60', type: 'number', step: '0.1' },
]

function VitalsForm({ values, onChange }) {
  return (
    <div className="vitals-grid">
      {vitalFields.map(({ key, label, unit, placeholder, type, step }) => (
        <div className="vital-field" key={key}>
          <label htmlFor={`vital-${key}`}>{label}</label>
          <div className="vital-input-wrap">
            <input
              className="vital-input"
              id={`vital-${key}`}
              type={type}
              min={type === 'number' ? '0' : undefined}
              max={key === 'spo2' ? '100' : undefined}
              step={step}
              placeholder={placeholder}
              value={values[key] ?? ''}
              onChange={(event) => onChange(key, event.target.value)}
            />
            <span className="vital-unit">{unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default VitalsForm
