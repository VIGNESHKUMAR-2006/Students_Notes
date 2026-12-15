# Student Notes

A full-stack MERN application with JWT authentication, per-user notes, PDF uploads, search, subject filtering, and React warm-up examples.

## Project structure

- `backend/` - Express, Mongoose, JWT, bcrypt, Multer
- `frontend/` - React, React Router, Axios, AuthContext

## Run locally

1. Install backend dependencies:
   ```powershell
   cd backend
   npm install
   ```
2. Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`. The provided MongoDB URI is already configured in the local `.env`.
3. Start the backend:
   ```powershell
   npm run dev
   ```
4. In another terminal, install and start the frontend:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173`.

## Security review

The critical route reviewed was `DELETE /api/notes/:id`.

- **Finding:** A route that trusted a note ID without checking ownership would allow IDOR.
- **Fix:** The route requires a valid JWT and deletes with both `_id` and `userId: req.userId`.
- **Finding:** Invalid MongoDB IDs can produce server errors.
- **Fix:** `mongoose.isValidObjectId()` rejects malformed IDs with a 400 response.
- **Finding:** Login responses can reveal whether an account exists.
- **Fix:** Invalid credentials return the same generic `401` message.
- **Finding:** Unlimited login attempts enable brute force.
- **Fix:** Auth endpoints are rate-limited.
"# Students_Notes" 
