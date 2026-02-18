# Task Management

This is a full-stack task management application designed to help users organize their tasks efficiently. It features a secure RESTful API backend built with Node.js and a modern, responsive frontend built with Next.js.

## Features

-   **User Authentication:** Secure registration and login with JWT (Access and Refresh tokens).
-   **Task Management:** Full CRUD (Create, Read, Update, Delete) functionality for tasks.
-   **Dynamic Filtering & Search:** Filter tasks by status (`pending`, `completed`) and search for tasks by title.
-   **Pagination:** Efficiently navigate through a large number of tasks on the dashboard.
-   **Responsive UI:** A clean, responsive interface built with Next.js and Tailwind CSS that works on all screen sizes.
-   **Robust Token Management:** The frontend client automatically handles the refresh of access tokens for a seamless and secure user experience.
-   **User Feedback:** Toast notifications provide immediate feedback for actions like creating, updating, or deleting tasks.

## Tech Stack

-   **Backend**: Node.js, TypeScript, Express, Prisma, PostgreSQL, JWT
-   **Frontend**: Next.js (App Router), React 19, TypeScript, Tailwind CSS, SweetAlert2

## Project Structure

The repository is structured as a monorepo with two main packages:

```
/
├── backend/  # Node.js, Express, and Prisma REST API
└── frontend/ # Next.js and Tailwind CSS client application
```

## Getting Started

Follow these steps to set up and run the project locally.

### Prerequisites

-   Node.js (v18 or higher is recommended)
-   npm (or a compatible package manager like Yarn)
-   A running PostgreSQL database instance

### 1. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up your environment variables. Copy the example file to create a new `.env` file:
    ```bash
    cp .env.example .env
    ```

4.  Edit the `.env` file with your local configuration. **Important:** To avoid port conflicts with the frontend, set the port to `3001`.

    ```env
    # Your PostgreSQL connection string
    DATABASE_URL="postgresql://user:password@localhost:5432/taskmanagement?schema=public"

    # Secure, random strings for JWT
    JWT_SECRET="your-super-secret-key"
    JWT_REFRESH_SECRET="your-super-secret-refresh-key"

    # Set the port for the API server
    PORT=3001
    ```

5.  Apply the database schema and migrations:
    ```bash
    npm run prisma:migrate
    ```

6.  Start the backend development server:
    ```bash
    npm run dev
    ```
    The API should now be running at `http://localhost:3001`.

### 2. Frontend Setup

1.  Open a **new terminal** and navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Create a local environment file:
    ```bash
    touch .env.local
    ```

4.  Add the API URL to your `.env.local` file. This should match the port you configured for the backend.
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:3001
    ```

5.  Start the frontend development server:
    ```bash
    npm run dev
    ```

### 3. Access the Application

Open your browser and navigate to `http://localhost:3000`. You can now register a new user or log in to start managing your tasks.
