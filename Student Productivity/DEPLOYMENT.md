# Deployment Guide — StudyFlow (MongoDB Atlas + Render + Vercel)

Follow these steps to take **StudyFlow** live in under 10 minutes.

---

## Step 1: Set Up MongoDB Atlas (Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in or create a free account.
2. Create a new **M0 Free** cluster in a region close to you.
3. Under **Database Access**, click **Add New Database User**:
   - Choose **Password** authentication.
   - Save the username and password securely.
4. Under **Network Access**, click **Add IP Address** → select **Allow Access from Anywhere (`0.0.0.0/0`)** so Render can connect.
5. Click **Connect** on your cluster → **Drivers** → copy the Node.js connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/studyflow?retryWrites=true&w=majority
   ```
   Replace `<username>` and `<password>` with your database user credentials and make sure `/studyflow` is included as the database name.

---

## Step 2: Deploy Backend to Render (Express API)

1. Push this repository to GitHub.
2. Go to [Render](https://render.com/) and click **New + → Web Service** (or **Blueprint** to auto-read `render.yaml`).
3. Connect your GitHub repository and configure:
   - **Name**: `studyflow-api`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Add **Environment Variables**:
   | Key | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `MONGO_URI` | Your MongoDB Atlas URI from Step 1 |
   | `JWT_SECRET` | A strong random 32+ character string |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_URL` | `https://your-app.vercel.app` (update after Step 3) |
5. Click **Create Web Service**. Once live, verify:
   ```text
   https://<your-render-service>.onrender.com/api/health
   ```
   Expected response:
   ```json
   { "success": true, "status": "healthy", "database": "connected" }
   ```

---

## Step 3: Deploy Frontend to Vercel (React App)

1. Go to [Vercel](https://vercel.com/) and click **Add New → Project**.
2. Import your GitHub repository and configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variable**:
   | Key | Value |
   | --- | --- |
   | `VITE_API_URL` | `https://<your-render-service>.onrender.com/api` |
4. Click **Deploy**. Note your live Vercel URL (e.g., `https://studyflow-xyz.vercel.app`).
5. Go back to **Render → Environment** and set `CLIENT_URL` to your exact Vercel URL (no trailing slash), then redeploy the backend if needed.

---

## Step 4: Verify Production End-to-End

1. Open your Vercel URL in a browser.
2. Register a new account and confirm login persists on page reload.
3. Create a Subject, a Task, and a Study Session.
4. Refresh the page to verify MongoDB Atlas persistence.
5. Note: Render free-tier services sleep after 15 minutes of inactivity; the first request after sleep may take ~30–50 seconds.

---

## Optional: Seed Demo Data into Atlas

From your local terminal (temporarily pointing `MONGO_URI` to Atlas):

```bash
cd backend
MONGO_URI="your_atlas_uri" npm run seed
```

Demo login credentials created by the seed script:
- **Email**: `demo@studyflow.edu`
- **Password**: `Password@123`
