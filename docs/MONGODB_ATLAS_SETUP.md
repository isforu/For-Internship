# MongoDB Atlas Connection Guide (INTERNIQO)

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free `M0` cluster.
2. Under **Database Access**, create a database user with `readWriteAnyDatabase` (or scoped `readWrite` on `interniqo`).
3. Under **Network Access**, allow your development IP (or `0.0.0.0/0` temporarily for staging; restrict in production).
4. Copy the SRV connection string from **Connect → Drivers (Node.js)**:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/interniqo?retryWrites=true&w=majority
   ```
5. Create `INTERNIQO/server/.env` from `.env.example` and paste your real values:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/interniqo?retryWrites=true&w=majority
   JWT_SECRET=<generate-with-crypto-randomBytes-48>
   CLIENT_URL=http://localhost:5173
   ```
6. Seed clearly labeled demo internships, tasks, and sample certificates:
   ```powershell
   cd "INTERNIQO\server"
   node src/utils/seed.js
   ```
7. Start the backend server:
   ```powershell
   node src/server.js
   ```
8. Verify database connectivity:
   Open `http://localhost:5000/api/health` and confirm `"database": "connected"`.
