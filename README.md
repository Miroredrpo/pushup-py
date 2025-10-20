# Real-Time Push-up Counter

This web application uses your device's camera to count push-ups in real-time. It's built with React, Vite, MediaPipe for pose estimation, and Supabase for the backend.

## Features

*   **Real-time Push-up Counting:** Uses MediaPipe BlazePose to accurately count push-ups.
*   **User Authentication:** Secure login and signup powered by Supabase Auth.
*   **Per-User Dashboard:** View your session history, totals, and progress over time.
*   **Privacy First:** Pose estimation runs entirely in the browser. Only rep counts and timestamps are sent to the server. No video is ever recorded or stored.

## Tech Stack

*   **Frontend:** React, Vite, Tailwind CSS
*   **Backend:** Supabase (Auth, Postgres, RLS)
*   **Pose Estimation:** MediaPipe BlazePose (via the `@mediapipe/pose` library)
*   **Charting:** Recharts

## Getting Started

### Prerequisites

*   Node.js (v16 or higher)
*   npm or yarn
*   A Supabase account (free tier is sufficient)

### 1. Set up Supabase

1.  **Create a new Supabase project.**
2.  **Database Schema:** In the Supabase SQL Editor, run the contents of `schema.sql` to create the `sessions` and `rep_events` tables and enable Row Level Security (RLS).
3.  **Authentication:**
    *   Enable the Email/Password provider in Supabase Auth settings.
    *   (Optional) Enable Google and GitHub OAuth providers. You'll need to follow the Supabase documentation to get the necessary client IDs and secrets.
4.  **Get API Keys:** Find your project's API URL and `anon` key in the "API" settings.

### 2. Local Development

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create an environment file:** Create a file named `.env` in the root of the project and add your Supabase credentials:
    ```
    VITE_SUPABASE_URL=YOUR_SUPABASE_URL
    VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

## Deployment on Render

This Vite application can be deployed as a Static Site on Render.

1.  **Create a new "Static Site" service on Render.**
2.  **Connect your repository.**
3.  **Configure the build settings:**
    *   **Build Command:** `npm run build`
    *   **Publish Directory:** `dist`
4.  **Add your environment variables** under the "Environment" tab.

## Data Privacy

This application is designed with privacy as a top priority.

*   **In-Browser Processing:** All video processing and pose estimation happens directly in your browser. Raw video footage never leaves your device.
*   **Minimal Data Storage:** The only data sent to the server is the compact, anonymized data required for your dashboard (e.g., rep counts, timestamps).
*   **Data Deletion:** You can delete any of your workout sessions from the dashboard at any time. Deleting a session also deletes all associated rep events.

## Push-up Counting Algorithm

The counting logic is based on the angle of the user's elbows.

*   **State Machine:** The algorithm uses a simple state machine (`up` -> `down` -> `up`). A rep is counted on the transition from `down` to `up`.
*   **Thresholds:**
    *   `DOWN_ANGLE_THRESHOLD`: ~70° (elbow angle to be considered "down")
    *   `UP_ANGLE_THRESHOLD`: ~160° (elbow angle to be considered "up")
*   **Debouncing:** A minimum time in the "down" state (`MIN_DOWN_TIME_MS`) is required to prevent jitter and false counts.
