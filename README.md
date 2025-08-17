# SkillSwap Frontend

A React + TypeScript frontend for the SkillSwap skill-sharing platform, built with Supabase for backend services.

## Features

- User authentication with Supabase Auth
- Profile management with skill matching
- User matching and discovery
- Real-time chat functionality
- Session scheduling
- File upload support with Supabase Storage

## Prerequisites

- Node.js 18+
- Supabase account and project

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create Supabase project:**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note down your project URL and anon key

3. **Set up database:**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the SQL from `supabase/schema.sql`

4. **Configure environment variables:**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

## Supabase Setup

### Database Tables
The application uses these Supabase tables:
- `profiles` - User profiles and skills
- `chat_messages` - Chat messages between users
- `sessions` - Scheduled learning sessions

### Storage
- `media` bucket - For storing profile pictures and media files

### Authentication
- Email/password authentication
- Row Level Security (RLS) enabled
- Automatic user profile creation

## Development

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **Backend:** Supabase (Auth, Database, Storage)

## Deployment

Build for production:
```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment to any static hosting service.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key | Yes |

## Database Schema

The application automatically creates the necessary database schema when you run the SQL from `supabase/schema.sql`. This includes:

- User profiles with skills
- Chat message storage
- Session scheduling
- File storage configuration
- Row Level Security policies
