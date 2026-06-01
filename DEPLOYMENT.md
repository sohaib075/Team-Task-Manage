# Google Cloud Platform (GCP) Deployment Guide

To satisfy the final requirement of the assessment, you must deploy this application to GCP. Because deploying requires a Google account and a billing profile, this must be done manually.

Here is the easiest, most modern way to deploy this stack on GCP:

## Step 1: Set up the Database (Cloud SQL)
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Navigate to **SQL** and click **Create Instance**.
3. Choose **PostgreSQL**.
4. Set an instance ID (e.g., `team-task-db`) and a secure password. 
5. Under "Connections", ensure "Public IP" is checked so your Cloud Run service can reach it.
6. Click **Create Instance** (this takes ~5 minutes).
7. Once created, click on the instance, go to **Databases** on the left menu, and click **Create Database**. Name it `team_task_manager`.

## Step 2: Deploy the Backend (Cloud Run)
1. In the GCP Console, search for **Cloud Run** and click **Deploy Container** -> **Service**.
2. Select **Continuously deploy new revisions from a source repository**.
3. Click **Set up with Cloud Build** and connect your GitHub repository (`sohaib075/Team-Task-Manage`).
4. Select the `master` branch.
5. For the **Build Type**, select **Dockerfile**.
   *(Note: You will need to add a simple `Dockerfile` in the `server` folder. See the bottom of this document for the Dockerfile code).*
6. In the Cloud Run setup, expand the **Container, Connections, Security** section:
   - Under **Variables & Secrets**, add your environment variables:
     - `PGHOST`: (The Public IP address of your Cloud SQL instance)
     - `PGPORT`: 5432
     - `PGUSER`: postgres
     - `PGPASSWORD`: (The password you set in Step 1)
     - `PGDATABASE`: team_task_manager
     - `NODE_ENV`: production
     - `SESSION_SECRET`: (Type a random string of characters)
7. Click **Create**. Google will now build and deploy your Node.js backend!
8. **Save the generated URL** (e.g., `https://server-xyz.a.run.app`).

## Step 3: Deploy the Frontend (Firebase Hosting or Cloud Run)
*(Firebase Hosting is part of GCP and is the easiest way to host Vite/React apps).*

1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add Project**. (You can attach it to your existing GCP project).
2. On your local computer, open the `client/.env.production` file (create it if it doesn't exist) and add your backend URL:
   ```env
   VITE_API_URL=https://<your-cloud-run-backend-url>/api
   ```
3. Update `client/src/api/client.js` to use `import.meta.env.VITE_API_URL` instead of the local proxy.
4. On your computer, run:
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
   cd client
   npm run build
   firebase deploy
   ```
6. **Save the generated URL** (e.g., `https://your-project.web.app`).

## Step 4: Final Assessment Submission
Message Indeed with:
1. **GitHub Repository:** `https://github.com/sohaib075/Team-Task-Manage`
2. **Deployed Link:** The Firebase URL you got in Step 3.

---

### Dockerfile for Backend (Place in `server/Dockerfile`)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```
