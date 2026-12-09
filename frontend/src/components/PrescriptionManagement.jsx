import { useMemo, useRef, useState } from 'react'
import { FileDown, Plus, Printer, ReceiptText, Trash2 } from 'lucide-react'

const frequencies = [
  'Once daily',
  'Twice daily',
  'Thrice daily',
  'Every 6 hours',
  'At bedtime',
  'As needed',
]

function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function newMedicine() {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `medicine-${Date.now()}-${Math.random()}`,
    name: '',
    dosage: '',
    frequency: 'Once daily',
    duration: '',
    instructions: 'After food',
  }
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function pdfText(document, value, x, y, width, fontSize = 9) {
  document.setFontSize(fontSize)
  const lines = document.splitTextToSize(String(value || '—'), width)
  document.text(lines, x, y)
  return lines.length * (fontSize * 0.45)
}

async function generatePdf(prescription, patient) {
  const { jsPDF } = await import('jspdf')
  const document = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = document.internal.pageSize.getWidth()
  const pageHeight = document.internal.pageSize.getHeight()
  const left = 17
  const right = pageWidth - 17
  const contentWidth = right - left
  let y = 18

  const ensureSpace = (height) => {
    if (y + height > pageHeight - 18) {
      document.addPage()
      y = 18
    }
  }
  const section = (title) => {
    ensureSpace(13)
    document.setFillColor(232, 243, 252)
    document.roundedRect(left, y, contentWidth, 8, 1.5, 1.5, 'F')
    document.setTextColor(25, 67, 109)
    document.setFont('helvetica', 'bold')
    document.setFontSize(9)
    document.text(title.toUpperCase(), left + 3, y + 5.4)
    y += 12
  }
  const field = (label, value, x, width) => {
    document.setTextColor(105, 124, 144)
    document.setFont('helvetica', 'bold')
    document.setFontSize(7)
    document.text(label.toUpperCase(), x, y)
    document.setTextColor(27, 45, 64)
    document.setFont('helvetica', 'normal')
    return pdfText(document, value, x, y + 5, width, 9)
  }

  document.setFillColor(30, 103, 176)
  document.rect(0, 0, pageWidth, 4, 'F')
  document.setTextColor(30, 103, 176)
  document.setFont('helvetica', 'bold')
  document.setFontSize(21)
  document.text('MediDesk', left, y + 3)
  document.setTextColor(85, 104, 124)
  document.setFont('helvetica', 'normal')
  document.setFontSize(9)
  document.text('MEDICAL PRESCRIPTION', right, y + 2, { align: 'right' })
  document.setFontSize(8)
  document.text(prescription.clinicName || 'Clinic details not provided', left, y + 9)
  y += 19
  document.setDrawColor(204, 218, 231)
  document.line(left, y, right, y)
  y += 9

  section('Doctor information')
  const doctorNameHeight = field('Doctor', prescription.doctorName, left, 75)
  field('Qualification', prescription.qualification || '—', left + 88, 75)
  y += Math.max(doctorNameHeight, 5) + 7
  const clinicHeight = field('Clinic', prescription.clinicName, left, 75)
  field('Registration number', prescription.registrationNumber || 'Not provided', left + 88, 75)
  y += Math.max(clinicHeight, 5) + 7

  section('Patient information')
  const patientHeight = field('Patient name', patient.name, left, 75)
  field('Patient ID', patient.token || patient.id, left + 88, 75)
  y += Math.max(patientHeight, 5) + 7
  const demographicsHeight = field('Age / gender', `${patient.age ?? '—'} years / ${patient.gender || '—'}`, left, 75)
  field('Consultation date', formatDate(prescription.consultationDate), left + 88, 75)
  y += Math.max(demographicsHeight, 5) + 7

  section('Clinical details')
  const diagnosisHeight = field('Diagnosis', prescription.diagnosis, left, contentWidth)
  y += Math.max(diagnosisHeight, 5) + 7
  const symptomsHeight = field('Symptoms / complaints', prescription.symptoms, left, contentWidth)
  y += Math.max(symptomsHeight, 5) + 7

  section('Medicines')
  const columns = [
    { title: 'Medicine', width: 49 },
    { title: 'Dosage', width: 28 },
    { title: 'Frequency', width: 34 },
    { title: 'Duration', width: 25 },
    { title: 'Instructions', width: 38 },
  ]
  const drawTableHeader = () => {
    document.setFillColor(30, 103, 176)
    document.rect(left, y, contentWidth, 8, 'F')
    document.setFont('helvetica', 'bold')
    document.setFontSize(7)
    document.setTextColor(255, 255, 255)
    let x = left + 2
    columns.forEach((column) => {
      document.text(column.title, x, y + 5.3)
      x += column.width
    })
    y += 8
  }
  drawTableHeader()
  prescription.medicines.forEach((medicine, index) => {
    const values = [
      `${index + 1}. ${medicine.name}`,
      medicine.dosage,
      medicine.frequency,
      medicine.duration,
      medicine.instructions,
    ]
    const lineCounts = values.map((value, cellIndex) =>
      document.splitTextToSize(String(value || '—'), columns[cellIndex].width - 4).length,
    )
    const rowHeight = Math.max(9, Math.max(...lineCounts) * 4 + 5)
    if (y + rowHeight > pageHeight - 18) {
      document.addPage()
      y = 18
      drawTableHeader()
    }
    if (index % 2 === 0) {
      document.setFillColor(246, 249, 252)
      document.rect(left, y, contentWidth, rowHeight, 'F')
    }
    document.setDrawColor(221, 229, 237)
    document.line(left, y + rowHeight, right, y + rowHeight)
    document.setTextColor(39, 55, 72)
    document.setFont('helvetica', 'normal')
    document.setFontSize(8)
    let x = left + 2
    values.forEach((value, cellIndex) => {
      document.text(
        document.splitTextToSize(String(value || '—'), columns[cellIndex].width - 4),
        x,
        y + 5,
      )
      x += columns[cellIndex].width
    })
    y += rowHeight
  })
  y += 8

  section('Advice and follow-up')
  const adviceHeight = field('Additional advice', prescription.advice || 'No additional advice', left, contentWidth)
  y += Math.max(adviceHeight, 5) + 7
  field('Follow-up date', prescription.followUpDate ? formatDate(prescription.followUpDate) : 'Not scheduled', left, contentWidth)
  y += 17

  ensureSpace(22)
  document.setDrawColor(120, 139, 158)
  document.line(right - 55, y, right, y)
  document.setTextColor(86, 103, 120)
  document.setFontSize(8)
  document.text('Doctor signature', right - 55, y + 5)
  document.setFont('helvetica', 'bold')
  document.text(prescription.doctorName, right - 55, y + 10)

  document.save(`MediDesk-prescription-${String(patient.name || 'patient').replace(/[^a-z0-9-]/gi, '-')}.pdf`)
}

function printPrescription(prescription, patient) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) return false

  const medicineRows = prescription.medicines.map((medicine, index) => `
    <tr>
      <td>${index + 1}. ${escapeHtml(medicine.name)}</td>
      <td>${escapeHtml(medicine.dosage)}</td>
      <td>${escapeHtml(medicine.frequency)}</td>
      <td>${escapeHtml(medicine.duration)}</td>
      <td>${escapeHtml(medicine.instructions)}</td>
    </tr>`).join('')

  printWindow.document.write(`<!doctype html>
    <html><head><title>MediDesk Prescription</title>
    <style>
      @page { size: A4; margin: 18mm; }
      * { box-sizing: border-box; }
      body { color: #1b2d40; font: 11pt Arial, sans-serif; margin: 0; }
      header { border-top: 5px solid #1e67b0; border-bottom: 1px solid #cdd9e5; padding: 10px 0 14px; }
      h1 { color: #1e67b0; font-size: 24pt; margin: 0 0 4px; }
      .clinic { color: #52677d; }
      .doc-title { float: right; color: #52677d; font-size: 10pt; font-weight: bold; }
      h2 { background: #e8f3fc; color: #19436d; font-size: 10pt; margin: 18px 0 8px; padding: 7px; text-transform: uppercase; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; }
      .label { color: #697c90; display: block; font-size: 8pt; font-weight: bold; margin-bottom: 3px; text-transform: uppercase; }
      table { border-collapse: collapse; width: 100%; }
      th { background: #1e67b0; color: white; font-size: 8pt; text-align: left; }
      th, td { border: 1px solid #d5e0e9; padding: 7px 6px; vertical-align: top; }
      td { font-size: 9pt; }
      .advice { white-space: pre-wrap; }
      .signature { margin: 46px 0 0 auto; text-align: left; width: 190px; }
      .signature-line { border-top: 1px solid #52677d; padding-top: 6px; }
      @media print { tr { break-inside: avoid; } }
    </style></head><body>
      <header><span class="doc-title">MEDICAL PRESCRIPTION</span><h1>MediDesk</h1><div class="clinic">${escapeHtml(prescription.clinicName)}</div></header>
      <h2>Doctor information</h2><div class="grid">
        <div><span class="label">Doctor</span>${escapeHtml(prescription.doctorName)}</div>
        <div><span class="label">Qualification</span>${escapeHtml(prescription.qualification || '—')}</div>
        <div><span class="label">Clinic</span>${escapeHtml(prescription.clinicName)}</div>
        <div><span class="label">Registration number</span>${escapeHtml(prescription.registrationNumber || 'Not provided')}</div>
      </div>
      <h2>Patient information</h2><div class="grid">
        <div><span class="label">Patient name</span>${escapeHtml(patient.name)}</div>
        <div><span class="label">Patient ID</span>${escapeHtml(patient.token || patient.id)}</div>
        <div><span class="label">Age / gender</span>${escapeHtml(patient.age)} years / ${escapeHtml(patient.gender)}</div>
        <div><span class="label">Consultation date</span>${escapeHtml(formatDate(prescription.consultationDate))}</div>
      </div>
      <h2>Clinical details</h2>
      <p><span class="label">Diagnosis</span>${escapeHtml(prescription.diagnosis)}</p>
      <p><span class="label">Symptoms / complaints</span>${escapeHtml(prescription.symptoms)}</p>
      <h2>Medicines</h2><table><thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead><tbody>${medicineRows}</tbody></table>
      <h2>Advice and follow-up</h2>
      <p class="advice"><span class="label">Additional advice</span>${escapeHtml(prescription.advice || 'No additional advice')}</p>
      <p><span class="label">Follow-up date</span>${escapeHtml(prescription.followUpDate ? formatDate(prescription.followUpDate) : 'Not scheduled')}</p>
      <div class="signature"><div class="signature-line">Doctor signature<br/><strong>${escapeHtml(prescription.doctorName)}</strong></div></div>
    </body></html>`)
  printWindow.document.close()
  window.setTimeout(() => {
    printWindow.focus()
    printWindow.print()
  }, 250)
  return true
}

function PrescriptionManagement({ patients, initialPatientId, onSavePrescription }) {
  const [selectedPatientId, setSelectedPatientId] = useState(initialPatientId ?? patients[0]?.id ?? '')
  const [doctorName, setDoctorName] = useState('')
  const [qualification, setQualification] = useState('')
  const [clinicName, setClinicName] = useState('MediDesk Clinic')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [symptoms, setSymptoms] = useState(
    () => patients.find((patient) => patient.id === (initialPatientId ?? patients[0]?.id))?.symptoms ?? '',
  )
  const [advice, setAdvice] = useState('')
  const [consultationDate, setConsultationDate] = useState(localDateKey())
  const [followUpDate, setFollowUpDate] = useState('')
  const [medicines, setMedicines] = useState([newMedicine()])
  const [notice, setNotice] = useState('')
  const formRef = useRef(null)
  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId)
  const previousPrescriptions = useMemo(
    () => (selectedPatient?.consultations ?? [])
      .filter((visit) => visit.prescriptionDetails || visit.prescription)
      .slice()
      .reverse(),
    [selectedPatient],
  )

  function updateMedicine(medicineId, fieldName, value) {
    setMedicines((current) => current.map((medicine) =>
      medicine.id === medicineId ? { ...medicine, [fieldName]: value } : medicine,
    ))
  }

  function makePrescription() {
    return {
      doctorName: doctorName.trim(),
      qualification: qualification.trim(),
      clinicName: clinicName.trim(),
      registrationNumber: registrationNumber.trim(),
      diagnosis: diagnosis.trim(),
      symptoms: symptoms.trim(),
      advice: advice.trim(),
      consultationDate,
      followUpDate,
      medicines: medicines.map(({ id: _id, ...medicine }) => ({
        ...medicine,
        name: medicine.name.trim(),
        dosage: medicine.dosage.trim(),
        duration: medicine.duration.trim(),
      })),
    }
  }

  function validateForm() {
    if (!selectedPatient) {
      setNotice('Select a patient before creating a prescription.')
      return false
    }
    return formRef.current?.reportValidity() ?? false
  }

  function savePrescription(event) {
    event.preventDefault()
    if (!validateForm() || !selectedPatient) return
    const details = makePrescription()
    onSavePrescription(selectedPatient.id, {
      diagnosis: details.diagnosis,
      notes: details.symptoms,
      prescription: details.medicines.map((medicine) =>
        `${medicine.name} — ${medicine.dosage}, ${medicine.frequency}, ${medicine.duration}, ${medicine.instructions}`,
      ).join('; '),
      prescriptionDetails: details,
    })
    setNotice(`Prescription saved to ${selectedPatient.name}'s medical history.`)
  }

  async function downloadPdf() {
    if (!validateForm() || !selectedPatient) return
    await generatePdf(makePrescription(), selectedPatient)
    setNotice('Prescription PDF downloaded.')
  }

  function print() {
    if (!validateForm() || !selectedPatient) return
    const opened = printPrescription(makePrescription(), selectedPatient)
    setNotice(opened ? 'Print preview opened in a separate window.' : 'Allow pop-ups to open the print preview.')
  }

  function selectPatient(patientId) {
    setSelectedPatientId(patientId)
    setSymptoms(patients.find((patient) => patient.id === patientId)?.symptoms ?? '')
    setNotice('')
  }

  return (
    <div className="prescription-layout">
      <section className="panel prescription-form-panel">
        <div className="panel-header">
          <div className="panel-title-wrap">
            <div className="panel-heading-icon"><ReceiptText size={16} /></div>
            <div>
              <h2 className="panel-title">Prescription details</h2>
              <p className="panel-caption">Patient information is populated from the selected record.</p>
            </div>
          </div>
        </div>

        <form className="panel-body prescription-form" ref={formRef} onSubmit={savePrescription}>
          <div className="prescription-section-heading">Patient information</div>
          <div className="prescription-fields">
            <label className="field">
              <span className="field-label">Patient profile <span className="required">*</span></span>
              <select
                className="select"
                value={selectedPatientId}
                onChange={(event) => selectPatient(event.target.value)}
                required
              >
                <option value="" disabled>Select a patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>{patient.name} · {patient.token}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Patient name</span>
              <input className="input" value={selectedPatient?.name ?? ''} readOnly />
            </label>
            <label className="field">
              <span className="field-label">Age</span>
              <input className="input" value={selectedPatient?.age ?? ''} readOnly />
            </label>
            <label className="field">
              <span className="field-label">Gender</span>
              <input className="input" value={selectedPatient?.gender ?? ''} readOnly />
            </label>
            <label className="field">
              <span className="field-label">Patient ID</span>
              <input className="input" value={selectedPatient?.token ?? selectedPatient?.id ?? ''} readOnly />
            </label>
            <label className="field">
              <span className="field-label">Date of consultation <span className="required">*</span></span>
              <input className="input" type="date" value={consultationDate} onChange={(event) => setConsultationDate(event.target.value)} required />
            </label>
          </div>

          <div className="prescription-section-heading">Doctor information</div>
          <div className="prescription-fields">
            <label className="field">
              <span className="field-label">Doctor name <span className="required">*</span></span>
              <input className="input" value={doctorName} onChange={(event) => setDoctorName(event.target.value)} placeholder="Enter doctor's name" maxLength={120} required />
            </label>
            <label className="field">
              <span className="field-label">Qualification</span>
              <input className="input" value={qualification} onChange={(event) => setQualification(event.target.value)} placeholder="e.g. MBBS, MD" maxLength={120} />
            </label>
            <label className="field">
              <span className="field-label">Clinic name <span className="required">*</span></span>
              <input className="input" value={clinicName} onChange={(event) => setClinicName(event.target.value)} maxLength={120} required />
            </label>
            <label className="field">
              <span className="field-label">Registration number <span className="optional-label">(optional)</span></span>
              <input className="input" value={registrationNumber} onChange={(event) => setRegistrationNumber(event.target.value)} placeholder="Registration number" maxLength={80} />
            </label>
          </div>

          <div className="prescription-section-heading">Clinical details</div>
          <div className="prescription-fields">
            <label className="field">
              <span className="field-label">Diagnosis <span className="required">*</span></span>
              <input className="input" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} placeholder="Enter diagnosis" maxLength={300} required />
            </label>
            <label className="field">
              <span className="field-label">Follow-up date</span>
              <input className="input" type="date" value={followUpDate} onChange={(event) => setFollowUpDate(event.target.value)} />
            </label>
            <label className="field prescription-field-full">
              <span className="field-label">Symptoms / complaints <span className="required">*</span></span>
              <textarea className="textarea" value={symptoms} onChange={(event) => setSymptoms(event.target.value)} rows="2" maxLength={1000} required placeholder="Symptoms from the patient record can be edited here" />
            </label>
          </div>

          <div className="prescription-section-heading medicine-heading">
            <span>Medicines</span>
            <button className="secondary-button" type="button" onClick={() => setMedicines((current) => [...current, newMedicine()])}>
              <Plus size={13} /> Add Medicine
            </button>
          </div>
          <div className="medicine-list">
            {medicines.map((medicine, index) => (
              <fieldset className="medicine-card" key={medicine.id}>
                <legend>Medicine {index + 1}</legend>
                {medicines.length > 1 && (
                  <button
                    className="icon-button medicine-remove"
                    type="button"
                    aria-label={`Remove medicine ${index + 1}`}
                    onClick={() => setMedicines((current) => current.filter((item) => item.id !== medicine.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
                <div className="prescription-fields">
                  <label className="field">
                    <span className="field-label">Medicine name <span className="required">*</span></span>
                    <input className="input" value={medicine.name} onChange={(event) => updateMedicine(medicine.id, 'name', event.target.value)} maxLength={120} required />
                  </label>
                  <label className="field">
                    <span className="field-label">Dosage <span className="required">*</span></span>
                    <input className="input" value={medicine.dosage} onChange={(event) => updateMedicine(medicine.id, 'dosage', event.target.value)} placeholder="e.g. 500 mg" maxLength={80} required />
                  </label>
                  <label className="field">
                    <span className="field-label">Frequency <span className="required">*</span></span>
                    <select className="select" value={medicine.frequency} onChange={(event) => updateMedicine(medicine.id, 'frequency', event.target.value)} required>
                      {frequencies.map((frequency) => <option key={frequency}>{frequency}</option>)}
                    </select>
                  </label>
                  <label className="field">
                    <span className="field-label">Duration <span className="required">*</span></span>
                    <input className="input" value={medicine.duration} onChange={(event) => updateMedicine(medicine.id, 'duration', event.target.value)} placeholder="e.g. 5 days" maxLength={80} required />
                  </label>
                  <label className="field">
                    <span className="field-label">Instructions <span className="required">*</span></span>
                    <select className="select" value={medicine.instructions} onChange={(event) => updateMedicine(medicine.id, 'instructions', event.target.value)} required>
                      <option>Before food</option>
                      <option>After food</option>
                      <option>With food</option>
                      <option>As directed</option>
                    </select>
                  </label>
                </div>
              </fieldset>
            ))}
          </div>

          <label className="field">
            <span className="field-label">Additional advice</span>
            <textarea className="textarea" value={advice} onChange={(event) => setAdvice(event.target.value)} rows="3" maxLength={1500} placeholder="Lifestyle advice or other clinician instructions" />
          </label>

          <div className="prescription-actions">
            <span className="prescription-notice" role="status">{notice}</span>
            <div>
              <button className="secondary-button" type="button" onClick={print}>
                <Printer size={14} /> Print Prescription
              </button>
              <button className="secondary-button" type="button" onClick={downloadPdf}>
                <FileDown size={14} /> Generate PDF
              </button>
              <button className="primary-button" type="submit">Save prescription</button>
            </div>
          </div>
        </form>
      </section>

      <section className="panel previous-prescriptions">
        <div className="panel-header">
          <div className="panel-title-wrap">
            <div className="panel-heading-icon"><ReceiptText size={16} /></div>
            <div>
              <h2 className="panel-title">Prescription history</h2>
              <p className="panel-caption">{selectedPatient ? `For ${selectedPatient.name}` : 'Select a patient to view prescriptions'}</p>
            </div>
          </div>
        </div>
        {previousPrescriptions.length ? (
          <div className="panel-body previous-prescription-list">
            {previousPrescriptions.map((visit, index) => (
              <article className="previous-prescription-card" key={`${visit.date}-${index}`}>
                <strong>{visit.diagnosis || 'Prescription'}</strong>
                <span>{formatDate(visit.prescriptionDetails?.consultationDate ?? visit.date?.slice(0, 10))}</span>
                {visit.prescriptionDetails?.medicines?.length ? (
                  <ul>
                    {visit.prescriptionDetails.medicines.map((medicine, medicineIndex) => (
                      <li key={`${medicine.name}-${medicineIndex}`}>{medicine.name} · {medicine.dosage}</li>
                    ))}
                  </ul>
                ) : <p>{visit.prescription}</p>}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <ReceiptText size={22} />
            <strong>No prescriptions recorded</strong>
            <span>Saved prescriptions for this patient will appear here.</span>
          </div>
        )}
      </section>
    </div>
  )
}

export default PrescriptionManagement
