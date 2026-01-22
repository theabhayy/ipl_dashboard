# 🏏 IPL Dashboard - Full Stack Application

A comprehensive full-stack application to visualize Indian Premier League (IPL) data. It features a Node.js/Express backend with a PostgreSQL database and a React/Vite frontend with a modern dark UI.

## 🏗️ Project Structure & Walkthrough

The project is organized as a monorepo with `client` and `server` directories.

```
ipl-dashboard/
├── client/                 # Frontend React Application
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable UI components (Layout, Cards, etc.)
│   │   ├── pages/          # Main application screens
│   │   │   ├── Dashboard.tsx   # Home page with charts and standings
│   │   │   ├── Teams.tsx       # Grid of all IPL teams
│   │   │   ├── TeamDetail.tsx  # Specific team roster and stats
│   │   │   └── Matches.tsx     # Match results and details
│   │   ├── types/          # TypeScript definitions (Team, Player, Match)
│   │   ├── api.ts          # Axios setup for backend communication
│   │   └── App.tsx         # Main router setup
│   ├── index.html          # Entry point
│   ├── tailwind.config.js  # Styling configuration
│   └── vite.config.ts      # Build configuration
│
├── server/                 # Backend Node.js Application
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema definitions (Teams, Players, Matches)
│   │   └── seed.ts         # Script to populate DB from JSON dataset
│   ├── src/
│   │   └── index.ts        # Main server entry point & API endpoints
│   ├── swagger.yaml        # OpenAPI/Swagger documentation
│   └── package.json        # Server dependencies
│
└── README.md               # This documentation
```

### Key Components

-   **Database (Prisma + PostgreSQL)**:
    -   `schema.prisma`: Defines the data structure. We have models for `Team`, `Player`, `Match`, and `Standing`.
    -   `seed.ts`: A powerful script that reads thousands of JSON files from the dataset to populate the database with real-world data, including calculating player career stats.

-   **Server (Express)**:
    -   `src/index.ts`: Exposes REST API endpoints.
        -   `GET /api/teams`: List all teams.
        -   `GET /api/teams/:id`: Get team details with player roster.
        -   `GET /api/matches`: Paginated match history.
        -   `GET /api/stats/*`: Endpoints for charts (wins, venue stats).
    -   Swagger UI is available at `/api-docs` for exploring endpoints.

-   **Client (React + Vite)**:
    -   Uses **Tailwind CSS** for a responsive, dark-themed UI.
    -   **Recharts** for visualizing data (Pie Charts, Bar Charts).
    -   **React Router** for navigation between Dashboard, Teams, and Match views.

---

## 🚀 How to Start the Project

### Prerequisites
-   **Node.js** (v18 or higher)
-   **PostgreSQL** installed and running.

### 1. Database Setup
First, create a PostgreSQL database for the project.
```bash
# In your terminal
createdb ipl_db
```

### 2. Server Setup
Navigate to the server directory, install dependencies, and seed the database.

```bash
cd server

# Install dependencies
npm install

# Create .env file
echo "DATABASE_URL=\"postgresql://YOUR_USER@localhost:5432/ipl_db\"" > .env
# NOTE: Replace YOUR_USER with your actual system username (e.g., abhaychauhan19)

# Push schema to database
npx prisma db push

# Seed the database (Populates Teams, Players, and Matches)
# This may take a few seconds as it processes player stats
npx prisma db seed

# Start the Backend Server
npm run dev
```
*The server will start on `http://localhost:3000`.*

### 3. Frontend Setup
Open a new terminal window, navigate to the client directory, and start the UI.

```bash
cd client

# Install dependencies
npm install

# Start the Development Server
npm run dev
```
*The frontend will start on `http://localhost:5173`.*

---

## ✅ Verification
1.  Open `http://localhost:5173` in your browser.
2.  You should see the **Dashboard** with the Points Table and Win Distribution charts.
3.  Go to **Teams**, click on a team (e.g., "Chennai Super Kings") to see their full player squad.
4.  Go to **Matches** to see the list of match results.



Screen Shots :

<img width="1710" height="984" alt="Screenshot 2026-01-22 at 6 39 37 PM" src="https://github.com/user-attachments/assets/46492578-dc67-4c92-bf6d-39d7c4e946b4" />

<img width="1710" height="984" alt="Screenshot 2026-01-22 at 6 43 47 PM" src="https://github.com/user-attachments/assets/e5355665-7657-494a-8e8b-c2d1b953c183" />

<img width="1710" height="984" alt="Screenshot 2026-01-22 at 6 43 59 PM" src="https://github.com/user-attachments/assets/48fb0e19-2eb1-47a3-95d5-38820571daee" />

<img width="1710" height="984" alt="Screenshot 2026-01-22 at 6 44 08 PM" src="https://github.com/user-attachments/assets/880eb226-753e-4296-b82f-108d0f84bf36" />


