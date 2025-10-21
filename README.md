# Auto-Commit Scheduler

A GitHub automation tool that automatically commits to your repositories on a configurable schedule. Built with React, Express, and GitHub's API.

![Auto-Commit Scheduler](https://img.shields.io/badge/status-active-success.svg)
![Node](https://img.shields.io/badge/node-20.x-blue.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Features

- 🔄 **Automated Commits** - Schedule commits hourly, daily, or weekly
- 📦 **Repository Selection** - Choose from all your GitHub repositories
- 🌿 **Branch Management** - Target specific branches
- ✏️ **Custom Messages** - Personalize commit messages with timestamps
- 🎯 **Manual Triggers** - Create instant commits on demand
- 📊 **Commit History** - View timeline of all automated and manual commits
- 🌓 **Dark Mode** - Beautiful UI with GitHub Primer design system
- ⏱️ **Live Countdown** - Real-time timer showing next scheduled commit

## Screenshots

*Dashboard with repository selector, scheduler configuration, and commit history*

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- TanStack Query for state management
- Tailwind CSS + Shadcn UI components
- Wouter for routing
- Framer Motion for animations

**Backend:**
- Express.js with TypeScript
- Octokit (GitHub REST API)
- node-cron for scheduling
- Drizzle ORM (PostgreSQL support)

## Quick Start

### Prerequisites

- Node.js 20.x or higher
- GitHub account
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/auto-commit-scheduler.git
   cd auto-commit-scheduler
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   GITHUB_CLIENT_ID=your_github_client_id
   GITHUB_CLIENT_SECRET=your_github_client_secret
   SESSION_SECRET=random_string_here
   PORT=5000
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:5000`

## GitHub OAuth Setup

To use this app, you need to create a GitHub OAuth App:

1. Go to GitHub → Settings → Developer settings → OAuth Apps
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: Auto-Commit Scheduler
   - **Homepage URL**: `http://localhost:5000` (development)
   - **Authorization callback URL**: `http://localhost:5000/auth/callback`
4. Click "Register application"
5. Copy the Client ID and generate a Client Secret
6. Add them to your `.env` file

## Usage

1. **Connect GitHub** - Authorize the app to access your repositories
2. **Select Repository** - Choose which repo to commit to
3. **Choose Branch** - Select the target branch
4. **Configure Schedule** - Pick your interval (hourly/daily/weekly)
5. **Customize Message** - Edit the commit message template
6. **Test It** - Click "Commit Now" to create a manual commit
7. **Enable Scheduler** - Toggle on to start automated commits

## How It Works

The app creates commits by adding timestamped files to a `.autocommit/` directory in your repository. This ensures every commit has actual changes and avoids empty commits.

Example commit structure:
```
.autocommit/
  └── 2025-10-21T19-30-00-000Z.txt
```

The scheduler uses node-cron to run at specified intervals and creates commits using GitHub's Git Database API.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions on deploying to:
- GitHub
- Heroku
- Other platforms

## Project Structure

```
auto-commit-scheduler/
├── client/              # React frontend
│   └── src/
│       ├── components/  # UI components
│       ├── pages/       # Page components
│       └── lib/         # Utilities
├── server/              # Express backend
│   ├── github.ts        # GitHub API integration
│   ├── scheduler.ts     # Cron job logic
│   ├── routes.ts        # API endpoints
│   └── storage.ts       # Data persistence
├── shared/              # Shared types and schemas
└── DEPLOYMENT.md        # Deployment guide
```

## API Endpoints

- `GET /api/repos` - List user's repositories
- `GET /api/repos/:owner/:repo/branches` - List repository branches
- `GET /api/config` - Get scheduler configuration
- `POST /api/config` - Update scheduler configuration
- `POST /api/commit` - Create manual commit
- `GET /api/history` - Get commit history

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type checking
npm run check
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Developed by **Archon**
- Built with [Replit](https://replit.com)
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Design inspired by [GitHub Primer](https://primer.style)

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/yourusername/auto-commit-scheduler/issues).

## Roadmap

- [ ] Database persistence for production
- [ ] Multiple repository support
- [ ] Webhook integration
- [ ] Commit analytics dashboard
- [ ] Custom scheduling patterns
- [ ] Team collaboration features

---

**Made with ❤️ by Archon**
