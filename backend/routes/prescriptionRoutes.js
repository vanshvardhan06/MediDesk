const express = require("express");
const database = require("../config/database");

const router = express.Router();

router.post("/", (request, response, next) => {
  const { patientId, visitId, diagnosis, medicines, instructions = "" } = request.body || {};
  if (
    typeof patientId !== "string" ||
    typeof diagnosis !== "string" ||
    !diagnosis.trim() ||
    !Array.isArray(medicines) ||
    medicines.length === 0 ||
    !medicines.every((medicine) => typeof medicine === "string")
  ) {
    return response.status(400).json({ error: "Patient, diagnosis, and at least one medicine are required" });
  }

  const finish = (id) => {
    database.run(
      `UPDATE visits SET diagnosis = ?, medicines = ?, instructions = ?, status = 'Completed'
       WHERE id = ? AND patient_id = ?`,
      [diagnosis.trim(), JSON.stringify(medicines), String(instructions), id, patientId],
      function onVisitUpdated(error) {
        if (error) return next(error);
        if (this.changes === 0) return response.status(404).json({ error: "Visit not found for this patient" });
        database.get("SELECT id, patient_id AS patientId, token, status FROM visits WHERE id = ?", [id], (selectError, visit) => {
          if (selectError) return next(selectError);
          response.json({ visit });
        });
      },
    );
  };

  if (typeof visitId === "string" && visitId) return finish(visitId);

  database.get("SELECT id FROM patients WHERE id = ?", [patientId], (error, patient) => {
    if (error) return next(error);
    if (!patient) return response.status(404).json({ error: "Patient not found" });
    database.get(
      "SELECT COALESCE(MAX(token), 0) + 1 AS token FROM visits WHERE date(created_at) = date('now', 'localtime')",
      (tokenError, tokenRow) => {
        if (tokenError) return next(tokenError);
        const id = require("node:crypto").randomUUID();
        database.run(
          "INSERT INTO visits (id, patient_id, token, status) VALUES (?, ?, ?, 'Waiting')",
          [id, patientId, tokenRow.token],
          (insertError) => {
            if (insertError) return next(insertError);
            finish(id);
          },
        );
      },
    );
  });
});

router.patch("/:visitId/complete", (request, response, next) => {
  database.run(
    "UPDATE visits SET status = 'Completed' WHERE id = ?",
    [request.params.visitId],
    function onVisitCompleted(error) {
      if (error) return next(error);
      if (this.changes === 0) return response.status(404).json({ error: "Visit not found" });
      response.json({ id: request.params.visitId, status: "Completed" });
    },
  );
});

router.get("/history/:patientId", (request, response, next) => {
  database.all(
    `SELECT id, patient_id AS patientId, token, status, diagnosis, medicines, instructions, created_at AS createdAt
     FROM visits WHERE patient_id = ? AND diagnosis IS NOT NULL ORDER BY created_at DESC`,
    [request.params.patientId],
    (error, rows) => {
      if (error) return next(error);
      try {
        response.json(rows.map((row) => ({
          ...row,
          medicines: JSON.parse(row.medicines),
        })));
      } catch (parseError) {
        next(parseError);
      }
    },
  );
});

module.exports = router;
