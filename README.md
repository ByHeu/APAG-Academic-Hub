# APAG Academic Hub

Unified Academic Portal & AI Academic Advisor for APAG — integrating student information management (SIS), GPA & curriculum tracking, 48+ administrative forms & workflows, and role-based workspaces for students, academic advisors, and administrators.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6
- **Styling & UI:** Tailwind CSS, `shadcn/ui` primitives (`clsx`, `tailwind-merge`, `class-variance-authority`), Lucide Icons
- **State & Routing:** Zustand, React Router v6
- **Data Visualization & Export:** Chart.js, Recharts, ExcelJS
- **Backend / Auth:** Supabase (`@supabase/supabase-js`)
- **Testing:** Vitest, Testing Library

## Key Features

- **Public Portal (`/portal`):**
  - Bento Grid layout with tabbed navigation for **48+ Administrative Forms**, **Collection Batches (Đợt thu)**, and **Announcements (Bảng tin)**.
  - Advisor Directory & Faculty contact quick access.
- **Student Workspace:**
  - Academic Overview Dashboard (GPA, accumulated credits `/ 120 TC`, academic standing).
  - Excel-style Curriculum & Study Plan tracking.
  - Grades & Transcript analytics with Excel export and print support.
  - Weekly/Monthly Timetable & Task/Deadline tracker.
  - Digital Student Profile & AI Academic Advisor.
- **Advisor & Admin Workspaces:**
  - Student advising, form & workflow processing, RBAC permissions, grade formula configuration, and system logs.

## Getting Started

### Prerequisites

- Node.js >= 18
- npm

### Installation

```bash
git clone https://github.com/td-nqah/APAG-Academic-Hub.git
cd APAG-Academic-Hub
npm install
```

### Development

```bash
npm run dev
```

### Build & Verification

```bash
# Type-check
npm run typecheck

# Run tests
npm run test

# Production build
npm run build
```

## Project Structure

```text
APAG-Academic-Hub/
├── public/asset/          # Official branding assets (APAG logo, banner)
├── css/                   # Global, theme variables, dashboard, sidebar & responsive styles
├── src/
│   ├── components/
│   │   ├── common/        # Shared UI components (ApagLogo, etc.)
│   │   ├── layout/        # Floating Pill Sidebar & Floating Header Navbar
│   │   └── ui/            # shadcn/ui primitives
│   ├── pages/
│   │   ├── public/        # Public Portal & Forms
│   │   ├── student/       # Student Dashboard, Grades, Curriculum, Timetable, Profile
│   │   ├── advisor/       # Advisor workspace & notifications
│   │   └── admin/         # Admin Dashboard, Users & RBAC, System settings
│   ├── store/             # Zustand unified store
│   └── lib/               # Utilities
├── package.json
└── tailwind.config.js
```
