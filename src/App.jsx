// src/App.jsx
// ─────────────────────────────────────────────────────────────────────────────
// التغييرات:
// 1. AppProvider → 3 providers منفصلة (Auth / Data / UI)
// 2. إصلاح Router: switch بدلاً من object literal
// 3. إزالة key={currentPage} من PageShell
// 4. AuthGate يقرأ من useAuth() مباشرةً
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense } from 'react';
import ErrorBoundary                    from './components/ErrorBoundary';
import { ToastProvider }                from './components/Toast';
import AppLayout                        from './layouts/AppLayout';
import styles                           from './styles/styles.js';
import { ROUTES }                       from './constants/routes';
import { AuthProvider, useAuth }        from './store/auth.context';
import { UIProvider,   useUI   }        from './store/ui.context';
import { DataProvider }                 from './store/data.context';

const LoginScreen       = lazy(() => import('./modules/LoginScreen'));
const Dashboard         = lazy(() => import('./modules/Dashboard'));
const StudentsPage      = lazy(() => import('./modules/students/StudentsPage'));
const GroupsPage        = lazy(() => import('./modules/groups/GroupsPage'));
const AttendancePage    = lazy(() => import('./modules/attendance/AttendancePage'));
const PaymentsPage      = lazy(() => import('./modules/payments/PaymentsPage'));
const TreasuryPage      = lazy(() => import('./modules/treasury/TreasuryPage'));
const ExamsPage         = lazy(() => import('./modules/exams/ExamsPage'));
const HomeworkPage      = lazy(() => import('./modules/homework/HomeworkPage'));
const MaterialsPage     = lazy(() => import('./modules/materials/MaterialsPage'));
const UsersPage         = lazy(() => import('./modules/users/UsersPage'));
const StudentReportPage = lazy(() => import('./modules/student-report/StudentReportPage'));
const ReportsPage       = lazy(() => import('./modules/reports/ReportsPage'));
const IDCardsPage       = lazy(() => import('./modules/id-cards/IDCardsPage'));
const NotificationsPage = lazy(() => import('./modules/notifications/NotificationsPage'));
const ActivityLogPage   = lazy(() => import('./modules/activity-log/ActivityLogPage'));
const SettingsPage      = lazy(() => import('./modules/settings/SettingsPage'));
const Placeholder       = lazy(() => import('./modules/Placeholder'));

function PageSkeleton() {
  return (
    <div style={{ padding:28 }}>
      <div className="skeleton" style={{ height:28, width:220, marginBottom:8, borderRadius:8 }}/>
      <div className="skeleton" style={{ height:16, width:160, marginBottom:24, borderRadius:6, opacity:.6 }}/>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {[1,2,3,4].map(i=><div key={i} className="skeleton" style={{height:90,borderRadius:14}}/>)}
      </div>
      <div className="skeleton" style={{ height:340, borderRadius:14 }}/>
    </div>
  );
}

function PageShell({ children }) {
  return (
    <ErrorBoundary label="الصفحة">
      <Suspense fallback={<PageSkeleton/>}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}

// ── PageRouter — إصلاح الـ anti-pattern ──────────────────────────────────────
// قبل: object literal ينشئ JSX لـ 16 صفحة في كل render
// بعد: switch ينشئ الصفحة الحالية فقط
// قبل: key={currentPage} على PageShell → unmount + remount في كل تنقل
// بعد: لا key → المكون يبقى mounted، يحافظ على state والـ scroll position
function PageRouter() {
  const { currentPage } = useUI();

  const renderPage = () => {
    switch (currentPage) {
      case ROUTES.DASHBOARD:      return <Dashboard/>;
      case ROUTES.STUDENTS:       return <StudentsPage/>;
      case ROUTES.GROUPS:         return <GroupsPage/>;
      case ROUTES.ATTENDANCE:     return <AttendancePage/>;
      case ROUTES.PAYMENTS:       return <PaymentsPage/>;
      case ROUTES.TREASURY:       return <TreasuryPage/>;
      case ROUTES.EXAMS:          return <ExamsPage/>;
      case ROUTES.HOMEWORK:       return <HomeworkPage/>;
      case ROUTES.MATERIALS:      return <MaterialsPage/>;
      case ROUTES.USERS:          return <UsersPage/>;
      case ROUTES.STUDENT_REPORT: return <StudentReportPage/>;
      case ROUTES.NOTIFICATIONS:  return <NotificationsPage/>;
      case ROUTES.REPORTS:        return <ReportsPage/>;
      case ROUTES.ID_CARDS:       return <IDCardsPage/>;
      case ROUTES.ACTIVITY_LOG:   return <ActivityLogPage/>;
      case ROUTES.SETTINGS:       return <SettingsPage/>;
      default:                    return <Dashboard/>;
    }
  };

  return <PageShell>{renderPage()}</PageShell>;
}

// ── AuthGate — يقرأ من useAuth() فقط ────────────────────────────────────────
// لا يُعاد render إلا عند login/logout — تغيير students أو theme لا يؤثر عليه
function AuthGate() {
  const { isLoggedIn, login } = useAuth();

  if (!isLoggedIn) {
    return (
      <ErrorBoundary label="شاشة الدخول">
        <Suspense fallback={
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#0a1628',color:'#4a9994',fontSize:16,fontFamily:'Cairo,sans-serif'}}>
            ⏳ جاري التحميل...
          </div>
        }>
          <LoginScreen onLogin={login}/>
        </Suspense>
      </ErrorBoundary>
    );
  }

  return <AppLayout><PageRouter/></AppLayout>;
}

// ── AuthConsumerForUI ─────────────────────────────────────────────────────────
// helper يقرأ canAccess من AuthContext ويمررها لـ UIProvider
// يحل circular dependency: UIProvider يحتاج canAccess لكن لا يجب أن يعرف AuthContext
function AuthConsumerForUI({ children }) {
  const { canAccess } = useAuth();
  return children(canAccess);
}

// ── App ───────────────────────────────────────────────────────────────────────
// ترتيب التداخل: Auth (خارج) → UI → Data → App content
// Auth في الخارج لأن UIProvider يحتاج canAccess منه
export default function App() {
  return (
    <AuthProvider>
      <AuthConsumerForUI>
        {(canAccess) => (
          <UIProvider canAccess={canAccess}>
            <DataProvider>
              <ToastProvider>
                <style>{styles}</style>
                <AuthGate/>
              </ToastProvider>
            </DataProvider>
          </UIProvider>
        )}
      </AuthConsumerForUI>
    </AuthProvider>
  );
}
