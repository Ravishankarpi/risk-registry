# Risk Register

A simple web app to track IT and business risks, their treatment plans, owners, and target dates.

It is built with **React + TypeScript + Vite** and **Material UI**.

---

## What It Does

- **Dashboard**: a quick overview of risks, ratings, and statuses.
- **Risk Register**: a table of all risks you can see, with search and export to CSV.
- **Risk Form**: create, view, or edit a risk, and add updates and evidence.
- **Target Date Reminders**: a bell icon shows risks due within 30 days.
- **Admin Tools**: manage dropdown lists, reminder settings, and target date history.

---

## Who Can Do What

You switch between roles from the top ribbon. Each role sees a different set of risks and actions.

| Role | Can See | Can Do |
| --- | --- | --- |
| **Admin** | All risks | Create, edit, delete risks, change target dates, manage masters |
| **Risk Owner** | Risks they own, plus risks they are assigned to | Edit secondary owner and action owners, add updates |
| **Secondary Owner** | Risks they support, plus risks they are assigned to | Add updates |
| **Action Owner** | Risks they are assigned to, plus risks they support | Add updates |

Only admins can change a target date. A reason is required, and the change history is visible to admins only.

---

## Key Features

### Risk Ratings and Statuses
- **Ratings**: Critical, High, Medium, Low
- **Statuses**: In Progress, Accepted, Closed, Transferred
- **Actions**: Mitigate, Accept, Transfer
- **Residual Rating**: High, Medium, Low

### Risk IDs
New risks get an automatic ID in the format `YYYY-R01`, `YYYY-R02`, and so on.

### Updates and Evidence
Each risk has a timeline of updates. Each update has a category (Update, Evidence, Decision, or General) and can include an evidence link or file name.

### Target Date History
Every target date change is recorded with the previous date, new date, reason, who made the change, and when.

### Export
The dashboard and the risk register can both be exported to a CSV file that opens cleanly in Excel.

### Demo Data
All data is stored in the browser's `localStorage`, so the app works without a server. Use the **Reset Data** option in the top ribbon to restore the sample data.

---

## Project Structure

```
src/
├── components/     # Screens: Dashboard, Risk Register, Risk Form, Admin, Sidebar, Top Ribbon
├── control/        # Reusable UI controls (buttons, dialogs, chips, dropdowns, tabs, etc.)
├── models/         # TypeScript types for risks, users, master data, and reminders
├── services/       # Business logic: risks, master data, config, export, auth, storage
├── theme/          # Colours and styling
└── App.tsx         # Main layout and navigation
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 20.19 or newer (or 22.12 or newer)

### Install and Run

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

### Other Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app in development mode |
| `npm run build` | Checks types and builds the app for production |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs the code linter |

---

## Notes

- The app uses **sample users and data** for demo purposes. Login is simulated by switching roles.
- Because data lives in your browser, clearing browser storage will remove your risks.
