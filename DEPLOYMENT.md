# Google Cloud Platform (GCP) Deployment Guide

To satisfy the final requirement of the assessment, you must deploy this application to GCP. Because deploying requires a Google account, this must be done manually. 

*Note: Since Google Cloud SQL does not have a free tier, we are using a completely free PostgreSQL database via Neon.tech for the backend to satisfy the requirement without paying.*

## Step 1: Set up the Free Database (Neon.tech)
1. Go to [Neon.tech](https://neon.tech/) and sign up for a free account (you can use GitHub or Google to log in).
2. Create a new project. Name it `team-task-manager` and select **Postgres 15** (or whichever is default).
3. Once the database is created, you will be taken to the Dashboard.
4. Find the **Connection Details** box.
5. Copy the **Postgres Connection String**. It will look something like this:
   `postgresql://neondb_owner:xxxxxxxx@ep-cool-butterfly-123456.us-east-2.aws.neon.tech/neondb?sslmode=require`
6. Keep this string copied. We will paste it into Google Cloud in the next step!

*(Optional Local Testing: You can paste this exact string into your `server/.env` file as `DATABASE_URL=...` and restart your local server right now to see it work!)*

## Step 2: Deploy the Backend (Google Cloud Run)
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Search for **Cloud Run** and click **Deploy Container** -> **Service**.
3. Select **Continuously deploy new revisions from a source repository**.
4. Click **Set up with Cloud Build** and connect your GitHub repository (`sohaib075/Team-Task-Manage`).
5. Select the `master` branch.
6. For the **Build Type**, select **Dockerfile**.
7. In the Cloud Run setup, expand the **Container, Connections, Security** section:
   - Under **Variables & Secrets**, add these two environment variables:
     - Name: `DATABASE_URL` | Value: *(Paste your Neon.tech connection string from Step 1)*
     - Name: `NODE_ENV` | Value: `production`
     - Name: `SESSION_SECRET` | Value: `a-very-secure-random-string-123`
8. Click **Create**. Google will now build and deploy your Node.js backend entirely for free!
9. **Save the generated URL** (e.g., `https://server-xyz.a.run.app`).

## Step 3: Deploy the Frontend (Firebase Hosting or Cloud Run)
*(Firebase Hosting is part of GCP, 100% free, and is the best way to host React apps).*

1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add Project**. (Attach it to your existing GCP project if prompted).
2. On your local computer, open the `client/.env.production` file (create it if it doesn't exist) and add your backend URL:
   ```env
   VITE_API_URL=https://<your-cloud-run-backend-url>/api
   ```
3. Update `client/src/api/client.js` to use `import.meta.env.VITE_API_URL` instead of the local proxy.
4. On your computer, open a terminal in the `client` folder and run:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   ```
   - Select your project.
   - Public directory: `dist`
   - Configure as single-page app: `Yes`
   - Automatic builds with GitHub: `No`
5. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```
6. **Save the generated URL** (e.g., `https://your-project.web.app`).

## Step 4: Final Assessment Submission
Message Indeed with:
1. **GitHub Repository:** `https://github.com/sohaib075/Team-Task-Manage`
2. **Deployed Link:** The Firebase URL you got in Step 3.
