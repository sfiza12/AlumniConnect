# 🤝 Contributing to AlumniConnect

Thank you for your interest in contributing to **AlumniConnect**! We welcome contributions from students, alumni, and developers of all experience levels. This guide will help you get started.

---

## 📋 Table of Contents

- [Code of Conduct](#-code-of-conduct)
- [Getting Started](#-getting-started)
- [Development Workflow](#-development-workflow)
- [Project Structure](#-project-structure)
- [Coding Guidelines](#-coding-guidelines)
- [Commit Messages](#-commit-messages)
- [Pull Request Process](#-pull-request-process)
- [Reporting Bugs](#-reporting-bugs)
- [Suggesting Features](#-suggesting-features)

---

## 📜 Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment. Please:

- Be welcoming and kind to newcomers
- Respect differing viewpoints and experiences
- Accept constructive feedback gracefully
- Focus on what is best for the community

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16.x or higher
- **npm** or **yarn** package manager
- **Git** installed on your machine

### Setting Up Your Development Environment

1. **Fork the repository** on GitHub by clicking the "Fork" button.

2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/<your-username>/AlumniConnect.git
   cd AlumniConnect
   ```

3. **Add the upstream remote**:
   ```bash
   git remote add upstream https://github.com/sfiza12/AlumniConnect.git
   ```

4. **Install dependencies** for both client and server:
   ```bash
   # Backend
   cd server
   npm install

   # Frontend
   cd ../client
   npm install
   ```

5. **Start the development servers**:
   ```bash
   # Terminal 1 — Backend (runs on http://localhost:3001)
   cd server
   npm run dev

   # Terminal 2 — Frontend (runs on http://localhost:5173)
   cd client
   npm run dev
   ```

> [!NOTE]
> On the first backend start, the SQLite database (`alumniconnect.sqlite`) is automatically created, migrated, and seeded with demo data.

---

## 🔄 Development Workflow

1. **Sync with upstream** before starting new work:
   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**, ensuring you follow the [Coding Guidelines](#-coding-guidelines).

4. **Test your changes** thoroughly by running both the frontend and backend locally.

5. **Commit your changes** using [conventional commit messages](#-commit-messages).

6. **Push to your fork** and open a Pull Request.

---

## 📂 Project Structure

```
AlumniConnect/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── layout/         # App shell, sidebar, navigation
│   │   │   └── ui/             # Buttons, inputs, cards
│   │   ├── data/               # Static/mock data files
│   │   ├── hooks/              # Custom React hooks
│   │   ├── lib/                # API utilities and helpers
│   │   ├── pages/              # Page-level view components
│   │   ├── main.jsx            # Application entry point & router
│   │   └── styles.css          # Global styles (Tailwind + custom)
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Express.js REST API
│   ├── db.js                   # SQLite setup, schema, migrations & seeds
│   ├── index.js                # Express routes and controllers
│   └── package.json
├── .gitignore
├── CONTRIBUTING.md             # This file
└── README.md                   # Project documentation
```

---

## ✅ Coding Guidelines

### General

- Write clean, readable, and self-documenting code
- Keep functions small and focused on a single responsibility
- Add comments only when the "why" is not obvious from the code itself

### Frontend (React)

- Use **functional components** with React hooks
- Follow the existing component structure in `client/src/components/`
- Use **Tailwind CSS** utility classes for styling — avoid inline styles
- Leverage **Framer Motion** for animations; keep them subtle and performant
- Use **Lucide React** icons for consistency
- Show user feedback using **React Hot Toast** notifications

### Backend (Express.js)

- Follow the existing route grouping pattern in `server/index.js`
- Use **parameterized queries** to prevent SQL injection — never interpolate user input
- Validate all incoming request data before processing
- Return appropriate HTTP status codes (200, 201, 400, 404, 409, 500)
- Use SQLite transactions for multi-step database operations

### Database

- Use `ensureColumn()` for additive migrations (see `server/db.js`)
- Never drop columns or tables that contain production data
- Add seed data for any new tables to support development and testing

---

## 💬 Commit Messages

We follow a simplified **Conventional Commits** format:

```
<type>: <short description>

[optional body with more details]
```

### Types

| Type       | Description                                    |
| :--------- | :--------------------------------------------- |
| `feat`     | A new feature                                  |
| `fix`      | A bug fix                                      |
| `docs`     | Documentation changes only                     |
| `style`    | Code style changes (formatting, no logic)      |
| `refactor` | Code changes that neither fix a bug nor add a feature |
| `test`     | Adding or updating tests                       |
| `chore`    | Build process, dependency updates, configs     |

### Examples

```
feat: add alumni search by graduation year
fix: resolve session scheduling timezone offset
docs: update README with new seed accounts
refactor: extract notification polling into custom hook
```

---

## 🔀 Pull Request Process

1. **Ensure your branch is up to date** with `main` before opening a PR.

2. **Fill out the PR description** clearly:
   - What does this PR do?
   - Why is this change needed?
   - How has it been tested?
   - Screenshots or recordings for UI changes

3. **Keep PRs focused** — one feature or fix per PR. Avoid combining unrelated changes.

4. **Respond to review feedback** promptly and make requested changes.

5. **Ensure all checks pass** before requesting a merge.

### PR Title Format

Use the same format as commit messages:
```
feat: add alumni search by graduation year
```

---

## 🐛 Reporting Bugs

If you find a bug, please [open an issue](https://github.com/sfiza12/AlumniConnect/issues/new) with:

- **Title**: A clear, concise description of the bug
- **Steps to Reproduce**: Numbered steps to trigger the bug
- **Expected Behavior**: What you expected to happen
- **Actual Behavior**: What actually happened
- **Screenshots**: If applicable, add screenshots or screen recordings
- **Environment**: Browser, OS, Node.js version

---

## 💡 Suggesting Features

We love feature suggestions! Please [open an issue](https://github.com/sfiza12/AlumniConnect/issues/new) with:

- **Title**: A short description of the feature
- **Problem Statement**: What problem does this feature solve?
- **Proposed Solution**: How do you envision it working?
- **Alternatives Considered**: Any alternative approaches you thought of
- **Additional Context**: Mockups, references, or examples from other platforms

---

## 🔐 Test Accounts

For development and testing, use these pre-seeded accounts (password: `password123`):

| Role              | Email                        | Details                          |
| :---------------- | :--------------------------- | :------------------------------- |
| Student           | `aarav.mehta@college.edu`    | CS, 2026 Batch                   |
| Student           | `nisha.rao@college.edu`      | IT, 2025 Batch                   |
| Alumni (Verified) | `priya.shah@alumni.edu`      | Google — Senior ML Engineer      |
| Alumni (Verified) | `arjun.menon@alumni.edu`     | Microsoft — Principal SWE        |
| Alumni (Verified) | `sara.khan@alumni.edu`       | Stripe — Frontend Lead           |
| Alumni (Pending)  | `isha.verma@alumni.edu`      | Atlassian — Backend Engineer     |

---

## 🙏 Thank You!

Every contribution — whether it's fixing a typo, improving documentation, reporting a bug, or building a new feature — makes AlumniConnect better for the entire community. We truly appreciate your time and effort!
