# Task Manager Web Application

A full-stack task management application built with React (Vite), Node.js, Express, and PostgreSQL.

## Features

- **User Authentication**: Register and login functionality
- **Task Management**: Create, read, update, and delete tasks
- **Task Status**: Track tasks with status (To Do, In Progress, Completed)
- **Deadline Tracking**: Set and monitor task deadlines
- **Notifications**: Browser notifications when 40% of time remains until deadline
- **Profile Management**: Update user profile information
- **Modern UI**: Beautiful, responsive design with gradient backgrounds

## Tech Stack

- **Frontend**: React 18 with Vite
- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: CSS3 with modern design

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository** (if applicable) or navigate to the project directory

2. **Install dependencies**:
   ```bash
   npm run install-all
   ```

3. **Set up PostgreSQL database**:
   - Make sure PostgreSQL is running
   - Create a database named `taskmanager`:
     ```sql
     CREATE DATABASE taskmanager;
     ```
   - Run the schema file to create tables:
     ```bash
     psql -U postgres -d taskmanager -f server/database/schema.sql
     ```

4. **Configure environment variables**:
   - The `.env` file should already be configured with:
     - DB_PASSWORD=1234
     - Other default values

5. **Start the application**:
   ```bash
   npm run dev
   ```

   This will start both the backend server (port 5000) and frontend development server (port 3000).

## Project Structure

```
TaskManagerApp/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context (Auth)
│   │   ├── services/       # API services
│   │   └── ...
│   └── package.json
├── server/                 # Express backend
│   ├── config/            # Database configuration
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   ├── database/          # Database schema
│   └── index.js           # Server entry point
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks
- `GET /api/tasks` - Get all tasks (authenticated)
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

## Usage

1. **Register/Login**: Start by creating an account or logging in
2. **Create Tasks**: Click "Add Task" to create new tasks with title, description, deadline, and status
3. **Manage Tasks**: Edit, delete, or update task status
4. **Filter Tasks**: Use filter buttons to view tasks by status
5. **Notifications**: Browser will notify you when 40% of time remains until deadline (requires notification permission)
6. **Profile**: Update your profile information from the Profile page

## Notification System

The app monitors task deadlines and sends browser notifications when:
- 40% of the total time allocated for a task has elapsed
- The task is not yet completed
- Browser notification permission has been granted

## Development

- Backend runs on: `http://localhost:5000`
- Frontend runs on: `http://localhost:3000`
- Vite proxy is configured to forward `/api` requests to the backend

## Notes

- Make sure PostgreSQL is running before starting the server
- Default database password is set to `1234` as specified
- JWT tokens expire after 7 days
- Passwords are hashed using bcrypt

