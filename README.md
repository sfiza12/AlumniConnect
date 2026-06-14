# 🎓 AlumniConnect

AlumniConnect is a modern, responsive, and feature-rich networking and mentorship platform designed to bridge the gap between current college students and alumni. It enables students to easily find verified mentors, schedule structured 1-on-1 sessions, seek professional guidance, and interact directly through a built-in messaging workspace.

---

## 🚀 Key Features

### 👨‍🎓 For Students
- **Alumni Mentors Directory**: Search and filter verified alumni based on company, role, or specific domain tags (e.g., *ML & AI*, *Web Development*, *DSA*, *System Design*).
- **Mentorship Scheduling**: Request sessions with custom goals, preferred modes (Google Meet, In-person), times, and topic categories (Career Guidance, DSA, Mock Interview, Resume Review).
- **Interactive Messaging**: Automatically opens a direct 1-on-1 chat room with a mentor once a session request is confirmed.
- **Feedback & Reviews**: Rate sessions (1-5 star scale) and leave comments to guide other students.
- **My Sessions Dashboard**: Keep track of scheduled, pending, and completed mentorship meetings.

### 👩‍💼 For Alumni
- **Request Management**: Review incoming mentorship proposals from students. Accept or decline them, specify direct meeting links, adjust scheduled times, and attach mentor notes.
- **Availability Adjustments**: Toggle session acceptance status, list available hours/days (e.g., "Weekday evenings"), and choose session types you're comfortable offering.
- **Direct Mentee Chats**: Coordinate pre-session agendas or post-session follow-ups in the messaging panel.

### 📊 Community Analytics & Administration
- **Verified Badge System**: Control verification status for alumni accounts through the admin directory interface.
- **Engagement Dashboard**: View real-time platform metrics including total alumni, active mentors, total sessions conducted, and active connections.
- **Trends & Activities**: Track trending learning domains by volume, upcoming sessions, and an activity log feed.

---

## 🛠️ Tech Stack

### Frontend
- **React 19** & **Vite** — Fast, component-driven SPA interface.
- **Tailwind CSS** — Sleek styling with custom themes.
- **Framer Motion** — Smooth page transitions and dynamic micro-animations.
- **Lucide React** — Premium, consistent UI iconography.
- **Recharts** — Engaging graphs and metrics visualization on the dashboard.
- **React Hot Toast** — Non-blocking, beautiful feedback notifications.

### Backend
- **Node.js** & **Express.js** — Secure and lightweight REST API layer.
- **SQLite** & **better-sqlite3** — High-performance, embedded database.
- **Node.js Crypto** — SHA-256 password hashing for secure authentication.
- **CORS** — Middleware enabling cross-origin client communication.

---

## 📊 Database Architecture

The application uses an embedded SQLite database (`server/alumniconnect.sqlite`). The schema is structured as follows:

```mermaid
erDiagram
    Student ||--o{ MentorshipRequest : requests
    Student ||--o{ Conversation : initiates
    Alumni ||--o{ MentorshipRequest : receives
    Alumni ||--o{ AlumniDomain : specializes
    Alumni ||--o{ Conversation : joins
    Domain ||--o{ AlumniDomain : categorizes
    MentorshipRequest ||--o| Session : schedules
    Session ||--o{ Feedback : receives
    Conversation ||--o{ Message : contains
    
    Student {
        INTEGER student_id PK
        TEXT name
        TEXT email UNIQUE
        INTEGER batch_year
        TEXT department
        TEXT password_hash
    }

    Alumni {
        INTEGER alumni_id PK
        TEXT name
        TEXT email UNIQUE
        INTEGER graduation_year
        TEXT company
        TEXT role
        INTEGER is_verified
        INTEGER is_accepting_sessions
        TEXT session_types
        TEXT available_note
        TEXT password_hash
    }

    Domain {
        INTEGER domain_id PK
        TEXT domain_name UNIQUE
    }

    AlumniDomain {
        INTEGER alumni_id FK
        INTEGER domain_id FK
    }

    MentorshipRequest {
        INTEGER request_id PK
        INTEGER student_id FK
        INTEGER alumni_id FK
        TEXT goal
        TEXT status "pending, confirmed, declined"
        TEXT requested_on
        TEXT session_type
        TEXT preferred_time
        TEXT preferred_mode
    }

    Session {
        INTEGER session_id PK
        INTEGER request_id FK
        TEXT scheduled_at
        TEXT mode "Google Meet, In-person"
        TEXT outcome_notes
        TEXT meeting_link
        TEXT meeting_mode
        TEXT mentor_notes
        TEXT status "scheduled"
    }

    Feedback {
        INTEGER feedback_id PK
        INTEGER session_id FK
        INTEGER rating "1-5"
        TEXT comments
        TEXT given_by "student, alumni"
    }

    Conversation {
        INTEGER conversation_id PK
        INTEGER student_id FK
        INTEGER alumni_id FK
        TEXT created_at
        TEXT updated_at
    }

    Message {
        INTEGER message_id PK
        INTEGER conversation_id FK
        TEXT sender_role "student, alumni"
        INTEGER sender_id
        TEXT content
        INTEGER is_seen "0, 1"
        TEXT created_at
    }
```

---

## 📂 Project Structure

```
AlumniConnect/
├── client/                     # Frontend Application
│   ├── src/
│   │   ├── components/         # Reusable layouts, buttons, and animations
│   │   ├── data/               # Static/mock data
│   │   ├── lib/                # API utility helpers
│   │   ├── pages/              # View components (Auth, Dashboard, Directory, etc.)
│   │   ├── main.jsx            # Application Router and State Root
│   │   └── styles.css          # Tailwind & custom CSS styles
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Backend REST API
│   ├── db.js                   # Database connection, schemas, migrations & seed scripts
│   ├── index.js                # Express controllers and endpoint routes
│   ├── alumniconnect.sqlite    # SQLite database file (auto-generated)
│   └── package.json
├── .gitignore                  # Git untracked pattern configurations
└── README.md                   # Project documentation
```

---

## ⚙️ Installation & Setup

Follow these steps to run the application locally on your machine.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16.x or higher recommended)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/sfiza12/AlumniConnect.git
cd AlumniConnect
```

### 2. Set up and start the Backend
Navigate to the `server/` directory, install the required packages, and run the developer server:
```bash
cd server
npm install
npm run dev
```
> [!NOTE]
> On the first start, the database file `alumniconnect.sqlite` is automatically generated, migrations are ran, and demo seed data is injected.

The API server will listen on: **`http://localhost:3001`**

### 3. Set up and start the Frontend
Open a new terminal session, navigate to the `client/` directory, install packages, and boot up the Vite dev client:
```bash
cd client
npm install
npm run dev
```

The application client will boot on: **`http://localhost:5173`** (or another port printed in your shell).

---

## 🔐 Seed Accounts for Testing

To bypass manual signup, you can log in directly using these pre-seeded test accounts. The password for all seed accounts is **`password123`**.

| User Type | Email | Company / Department | Info / Badges |
| :--- | :--- | :--- | :--- |
| **Student** | `aarav.mehta@college.edu` | Computer Science | 2026 Batch |
| **Student** | `nisha.rao@college.edu` | Information Technology | 2025 Batch |
| **Alumni (Mentor)** | `priya.shah@alumni.edu` | Google | Senior ML Engineer (Verified) |
| **Alumni (Mentor)** | `arjun.menon@alumni.edu` | Microsoft | Principal Software Engineer (Verified) |
| **Alumni (Mentor)** | `sara.khan@alumni.edu` | Stripe | Frontend Lead (Verified) |
| **Alumni (Pending)** | `isha.verma@alumni.edu` | Atlassian | Backend Engineer (Needs verification) |

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE details for details.
