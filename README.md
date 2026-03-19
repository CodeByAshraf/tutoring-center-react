# مركز النور — React Architecture v2

## Quick Start
```bash
npm install && npm run dev
# http://localhost:5173
# Login: admin / admin123  OR  sec01 / sec123
```

## Structure
```
src/
├── App.jsx                    Root: Provider + Router + Layout
├── constants/                 Routes, theme tokens
├── context/AppContext.jsx     Global state + useApp() hook
├── services/                  Pure business logic (no React)
│   ├── studentService.js
│   ├── paymentService.js
│   └── attendanceService.js
├── hooks/                     React bridges to services
│   ├── useStudents.js         CRUD + filter + pagination
│   ├── usePayments.js
│   ├── useAttendance.js
│   ├── useForm.js             Generic validated form hook
│   └── useErrorHandler.js
├── layouts/                   App shell
│   ├── AppLayout.jsx
│   ├── SidebarNav.jsx
│   ├── TopBar.jsx
│   └── icons.jsx
├── components/
│   ├── ui/                    Button, Badge, Modal, Table, KpiCard, Avatar, Tabs
│   ├── forms/                 FormField, SearchBar
│   └── shared/                PageHeader, Card, EmptyState
├── modules/
│   ├── Dashboard.jsx          ✅ Complete
│   ├── students/              ✅ Full CRUD
│   ├── notifications/         ✅ Complete
│   ├── activity-log/          ✅ Complete
│   ├── settings/              ✅ Complete
│   └── [groups/attendance/payments/exams/reports/id-cards]/  🔧 Ready
├── data/initialData.js        Seed data
├── utils/helpers.js           Pure utilities
└── styles/styles.js           CSS string, 6 themes
```

## Adding a Module
1. Create `src/modules/your-module/YourPage.jsx`
2. Add service: `src/services/yourService.js`
3. Add hook: `src/hooks/useYourModule.js`
4. Lazy import in `App.jsx`
5. Add to `constants/routes.js`

## Themes: teal | dark | light | midnight | emerald | rose
