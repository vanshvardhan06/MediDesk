# MediDesk

Offline-first clinic management and digital prescription system.

## Requirements

- Node.js 18 or later
- npm

## Run locally

Start the backend in one terminal:

```bash
cd backend
npm install
npm start
```

The Express API listens on `http://localhost:5000`. SQLite creates its local database at `backend/storage/medidesk.db` on startup.

Start the frontend in another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The frontend connects to the API at `http://localhost:5000/api`.

## Team split

- **Vansh:** Full-stack coordination and application integration
- **Radhika:** Frontend experience, reception workflow, and patient history
- **Yashraj:** Backend APIs, SQLite data model, and encryption utilities
- **Yash:** Prescription workflow, templates, and printable prescription
