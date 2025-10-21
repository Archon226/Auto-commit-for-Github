# Auto-Commit Scheduler

## Overview

The Auto-Commit Scheduler is a GitHub automation tool that allows users to automatically commit to their repositories on a configurable schedule. The application enables users to select a repository, configure commit intervals (hourly, daily, or weekly), customize commit messages, and manually trigger commits on demand. It maintains a history of all automated and manual commits.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework**: React with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens following GitHub's Primer design system aesthetic

**Design Philosophy:**
- Developer-first interface with minimal decorative elements
- Dark mode as primary theme with light mode support
- System-based design approach inspired by GitHub and Linear
- Clean information hierarchy prioritizing commit status and scheduling

**Component Structure:**
- Modular component architecture with clear separation of concerns
- Reusable UI components in `client/src/components/ui/`
- Feature-specific components in `client/src/components/`
- Single-page dashboard layout as primary interface

### Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for HTTP server
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured via Drizzle, using Neon serverless driver)
- **Scheduler**: node-cron for automated commit scheduling

**Architecture Pattern:**
- RESTful API design with clear endpoint separation
- In-memory storage abstraction layer (`IStorage` interface) allowing for easy database implementation
- Separation of concerns: routing, business logic (scheduler), and data access layers
- GitHub API integration through Octokit with automatic token refresh

**Key Design Decisions:**

1. **Storage Abstraction**: The `IStorage` interface provides flexibility between in-memory storage (development) and database-backed storage (production). This allows the application to work without a database initially while supporting full persistence later.

2. **Scheduler Management**: Single cron task instance that reconfigures based on user settings. The scheduler validates configuration before creating commits and updates next commit timestamps.

3. **GitHub Authentication**: Uses Replit's connector system for OAuth token management with automatic refresh. Never caches the Octokit client to ensure fresh tokens on each request.

4. **Commit Strategy**: Creates timestamp-based files in `.autocommit/` directory to ensure genuine changes on each commit, avoiding empty commits.

### API Endpoints

- `GET /api/repos` - Fetch authenticated user's repositories
- `GET /api/repos/:owner/:repo/branches` - Fetch branches for a specific repository
- `GET /api/config` - Retrieve current commit configuration
- `POST /api/config` - Update commit configuration and scheduler
- `POST /api/commit/manual` - Trigger immediate manual commit
- `GET /api/history` - Retrieve commit history

### Database Schema

**Users Table** (`users`):
- Basic user authentication (currently unused, prepared for future multi-user support)
- UUID primary key, username, and password fields

**Commit Configurations Table** (`commit_configs`):
- Repository selection (owner, repository, branch)
- Scheduling configuration (interval: hourly/daily/weekly)
- Message template with timestamp placeholder
- Enable/disable toggle
- Timestamp tracking for last and next commits

**Commit History Table** (`commit_histories`):
- Tracks all commits (automated and manual)
- Links to repository and stores commit details
- Timestamp and type (auto/manual) for each entry

### External Dependencies

**GitHub Integration:**
- **Octokit REST API** (`@octokit/rest`): Primary interface for GitHub operations including repository listing, branch fetching, and commit creation
- **Authentication**: Replit's GitHub connector for OAuth token management with automatic refresh
- **Operations**: Git tree creation, blob creation, reference updates for atomic commits

**Database:**
- **Neon Serverless PostgreSQL** (`@neondatabase/serverless`): Serverless Postgres driver optimized for edge/serverless environments
- **Drizzle ORM** (`drizzle-orm`): Type-safe ORM with schema-first approach
- Connection managed via `DATABASE_URL` environment variable

**Scheduling:**
- **node-cron**: Cron-based task scheduler for automated commits
- Supports flexible interval patterns (hourly, daily, weekly)
- Single task instance that reconfigures based on user settings

**Session Management:**
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- Provides persistent session storage across server restarts

**UI Components:**
- **Radix UI**: Unstyled, accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library following consistent design patterns
- **Lucide React**: Icon library for consistent iconography

**Development Tools:**
- **Vite**: Fast development server with HMR
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast production bundling for server code
- **Replit Development Plugins**: Error overlay, cartographer, dev banner for enhanced Replit experience