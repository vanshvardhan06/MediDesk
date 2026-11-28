const { randomUUID } = require("node:crypto");
const express = require("express");
const database = require("../config/database");

const router = express.Router();

function parsePatient(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    allergies: JSON.parse(row.allergies),
    vitals: JSON.parse(row.vitals),
    createdAt: row.created_at,
  };
}

router.post("/register", (request, response, next) => {
  const { name, phone, allergies = [], vitals = {} } = request.body || {};
  if (typeof name !== "string" || !name.trim() || typeof phone !== "string" || !phone.trim()) {
    return response.status(400).json({ error: "Patient name and phone are required" });
  }
  if (!Array.isArray(allergies) || typeof vitals !== "object" || vitals === null || Array.isArray(vitals)) {
    return response.status(400).json({ error: "Allergies and vitals have an invalid format" });
  }

  const patient = {
    id: randomUUID(),
    name: name.trim(),
    phone: phone.trim(),
    allergies: JSON.stringify(allergies),
    vitals: JSON.stringify(vitals),
  };
  database.run(
    "INSERT INTO patients (id, name, phone, allergies, vitals) VALUES (?, ?, ?, ?, ?)",
    [patient.id, patient.name, patient.phone, patient.allergies, patient.vitals],
    function onPatientInserted(error) {
      if (error) return next(error);
      database.get(
        "SELECT COALESCE(MAX(token), 0) + 1 AS token FROM visits WHERE date(created_at) = date('now', 'localtime')",
        (tokenError, tokenRow) => {
          if (tokenError) return next(tokenError);
          const visit = { id: randomUUID(), patientId: patient.id, token: tokenRow.token, status: "Waiting" };
          database.run(
            "INSERT INTO visits (id, patient_id, token) VALUES (?, ?, ?)",
            [visit.id, visit.patientId, visit.token],
            (visitError) => {
              if (visitError) return next(visitError);
              response.status(201).json({
                patient: parsePatient(patient),
                visit: { id: visit.id, patientId: visit.patientId, name: patient.name, token: visit.token, status: visit.status },
              });
            },
          );
        },
      );
    },
  );
});

router.get("/search", (request, response, next) => {
  const query = typeof request.query.q === "string" ? request.query.q.trim() : "";
  if (query.length < 1) return response.json([]);
  const pattern = `%${query}%`;
  database.all(
    "SELECT * FROM patients WHERE name LIKE ? OR phone LIKE ? ORDER BY name LIMIT 20",
    [pattern, pattern],
    (error, rows) => {
      if (error) return next(error);
      try {
        response.json(rows.map(parsePatient));
      } catch (parseError) {
        next(parseError);
      }
    },
  );
});

router.get("/queue", (_request, response, next) => {
  database.all(
    `SELECT visits.id, visits.patient_id AS patientId, visits.token, visits.status, patients.name
     FROM visits JOIN patients ON patients.id = visits.patient_id
     WHERE date(visits.created_at) = date('now', 'localtime')
     ORDER BY visits.token`,
    (error, rows) => {
      if (error) return next(error);
      response.json(rows);
    },
  );
});

module.exports = router;
