export default function PrintableParchi({ patient, prescription, qrDataUrl }) {
  if (!patient || !prescription) return null;

  return (
    <article className="parchi hidden">
      <header className="parchi-header">
        <div>
          <h1>MediDesk Clinic</h1>
          <p>Patient care · Digital prescription</p>
        </div>
        {qrDataUrl && <img src={qrDataUrl} alt="Prescription QR code" />}
      </header>
      <hr />
      <p><strong>Patient:</strong> {patient.name} <span className="parchi-spacer" /><strong>Phone:</strong> {patient.phone}</p>
      <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
      <h2>Diagnosis</h2>
      <p>{prescription.diagnosis}</p>
      <h2>Medicines</h2>
      <ol>{prescription.medicines?.map((medicine) => <li key={medicine}>{medicine}</li>)}</ol>
      <h2>Instructions</h2>
      <p>{prescription.instructions || "As directed by your doctor."}</p>
      <footer>Doctor signature: ____________________</footer>
    </article>
  );
}
