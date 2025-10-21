# Deployment Guide: GitHub + Heroku

This guide will help you deploy your Auto-Commit Scheduler app to GitHub and Heroku.

---

## Part 1: Push to GitHub

### Option A: Using Replit's Git Integration (Recommended)

1. **Open the Version Control panel** in Replit:
   - Click the **Git icon** in the left sidebar (looks like a branch)
   - Or press `Ctrl+Shift+G` (Windows/Linux) or `Cmd+Shift+G` (Mac)

2. **Initialize Git repository** (if not already done):
   - Click "Initialize Git repository" if prompted

3. **Create a new GitHub repository**:
   - Go to [GitHub](https://github.com/new)
   - Create a new repository (e.g., "auto-commit-scheduler")
   - **DO NOT** initialize with README, .gitignore, or license
   - Copy the repository URL (e.g., `https://github.com/yourusername/auto-commit-scheduler.git`)

4. **Connect Replit to GitHub**:
   - In Replit's Git panel, click "Connect to GitHub"
   - Or run in Shell: `git remote add origin https://github.com/yourusername/auto-commit-scheduler.git`

5. **Stage and commit your code**:
   - In the Git panel, stage all files (click the + button next to each file or "Stage all")
   - Enter a commit message like "Initial commit: Auto-Commit Scheduler"
   - Click "Commit"

6. **Push to GitHub**:
   - Click "Push" in the Git panel
   - Or run in Shell: `git push -u origin main`

### Option B: Download and Push Manually

1. **Download your Replit project**:
   - Click the three dots (⋮) menu in Replit
   - Select "Download as zip"
   - Extract the zip file on your computer

2. **Initialize Git and push**:
   ```bash
   cd auto-commit-scheduler
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/auto-commit-scheduler.git
   git branch -M main
   git push -u origin main
   ```

---

## Part 2: Deploy to Heroku

### Prerequisites

1. **Create a Heroku account**: [https://signup.heroku.com/](https://signup.heroku.com/)
2. **Install Heroku CLI**: [https://devcenter.heroku.com/articles/heroku-cli](https://devcenter.heroku.com/articles/heroku-cli)

### Step 1: Prepare Your App

**Important**: Before deploying, you need to add the Node.js version to `package.json`:

1. Open `package.json`
2. Add this after the `"license"` field:
   ```json
   "engines": {
     "node": "20.x"
   },
   ```

### Step 2: Deploy to Heroku

#### Option A: Deploy from GitHub (Recommended)

1. **Login to Heroku Dashboard**: [https://dashboard.heroku.com/](https://dashboard.heroku.com/)

2. **Create a new app**:
   - Click "New" → "Create new app"
   - Enter app name (e.g., "my-auto-commit-scheduler")
   - Choose a region
   - Click "Create app"

3. **Connect to GitHub**:
   - Go to "Deploy" tab
   - Select "GitHub" as deployment method
   - Click "Connect to GitHub"
   - Search for your repository name
   - Click "Connect"

4. **Deploy**:
   - Scroll to "Manual deploy" section
   - Select the `main` branch
   - Click "Deploy Branch"
   - Wait for build to complete ✅

5. **View your app**:
   - Click "Open app" button
   - Your app is live! 🚀

#### Option B: Deploy via CLI

1. **Login to Heroku**:
   ```bash
   heroku login
   ```

2. **Create Heroku app**:
   ```bash
   heroku create my-auto-commit-scheduler
   ```

3. **Deploy**:
   ```bash
   git push heroku main
   ```

4. **Open your app**:
   ```bash
   heroku open
   ```

### Step 3: Configure Environment Variables

Your app needs a GitHub OAuth token to work. Set it up in Heroku:

1. **Get your GitHub token**:
   - In your Replit project, the GitHub connector is already configured
   - You'll need to create a GitHub OAuth App for production:
     - Go to GitHub → Settings → Developer settings → OAuth Apps
     - Click "New OAuth App"
     - Fill in details:
       - Application name: `Auto-Commit Scheduler`
       - Homepage URL: `https://your-app-name.herokuapp.com`
       - Authorization callback URL: `https://your-app-name.herokuapp.com/auth/callback`
     - Click "Register application"
     - Copy the **Client ID** and generate a **Client Secret**

2. **Set config vars in Heroku**:
   
   **Via Dashboard**:
   - Go to your app → Settings → Config Vars
   - Click "Reveal Config Vars"
   - Add these variables:
     ```
     GITHUB_CLIENT_ID = your_client_id
     GITHUB_CLIENT_SECRET = your_client_secret
     SESSION_SECRET = random_string_here
     PORT = 5000
     ```

   **Via CLI**:
   ```bash
   heroku config:set GITHUB_CLIENT_ID=your_client_id
   heroku config:set GITHUB_CLIENT_SECRET=your_client_secret
   heroku config:set SESSION_SECRET=random_string_here
   heroku config:set PORT=5000
   ```

### Step 4: Database Setup (Optional)

Currently, your app uses in-memory storage. For production with Heroku, you should use a database:

1. **Add Heroku Postgres**:
   ```bash
   heroku addons:create heroku-postgresql:mini
   ```
   This automatically sets `DATABASE_URL` environment variable.

2. **Update your code** to use the database instead of in-memory storage:
   - The schema is already defined in `shared/schema.ts`
   - You'll need to modify `server/storage.ts` to use Drizzle with Postgres
   - Run migrations with `npm run db:push`

---

## Part 3: Testing Your Deployment

1. **Visit your Heroku app URL**: `https://your-app-name.herokuapp.com`

2. **Connect GitHub**:
   - Click "Connect to GitHub"
   - Authorize the app

3. **Test the flow**:
   - Select a repository and branch
   - Configure the scheduler
   - Create a manual commit
   - Enable the scheduler

---

## Troubleshooting

### App crashes on Heroku

**Check logs**:
```bash
heroku logs --tail
```

**Common issues**:
- Missing environment variables → Set config vars
- Port not configured → Ensure `PORT` env var is set
- Build failed → Check `package.json` has correct scripts

### GitHub authentication fails

- Verify OAuth app callback URL matches your Heroku domain
- Check `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` are set correctly
- Ensure your Heroku app is using HTTPS (Heroku does this by default)

### Scheduler not working

- The in-memory scheduler will reset when Heroku restarts your app (every 24 hours)
- **Solution**: Implement database-backed persistence for production

---

## Updating Your App

Whenever you make changes:

1. **Commit changes**:
   ```bash
   git add .
   git commit -m "Your update message"
   git push origin main
   ```

2. **Redeploy to Heroku**:
   - If using GitHub integration: Heroku auto-deploys (if enabled)
   - If using CLI: `git push heroku main`

---

## Production Checklist

Before going live:

- [ ] Add Node.js version to `package.json` (`"engines": {"node": "20.x"}`)
- [ ] Create GitHub OAuth App with production callback URL
- [ ] Set all environment variables in Heroku
- [ ] Consider adding database for persistent storage
- [ ] Test complete user journey on Heroku app
- [ ] Set up custom domain (optional)
- [ ] Enable auto-deploy from GitHub (optional)

---

## Resources

- **Heroku Node.js Guide**: [https://devcenter.heroku.com/articles/deploying-nodejs](https://devcenter.heroku.com/articles/deploying-nodejs)
- **GitHub OAuth Apps**: [https://docs.github.com/en/developers/apps/building-oauth-apps](https://docs.github.com/en/developers/apps/building-oauth-apps)
- **Heroku CLI Reference**: [https://devcenter.heroku.com/articles/heroku-cli-commands](https://devcenter.heroku.com/articles/heroku-cli-commands)

---

**Your app is ready to deploy! 🚀**

If you need help with any step, feel free to ask!

---

*Created by Archon*
