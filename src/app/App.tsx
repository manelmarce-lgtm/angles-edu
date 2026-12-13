import { HashRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { PublicOnly, RequireRole } from "./guards";
import { PATHS } from "./paths";
import { AppShell } from "./layouts/AppShell";
import { NotFound } from "./pages/NotFound";
import { LoginPage } from "@/features/auth/LoginPage";
import { LandingPage } from "@/features/landing/LandingPage";
import { AccountPage } from "@/features/account/AccountPage";
import { ReviewPage } from "@/features/student/ReviewPage";
import { ToastProvider } from "@/components/Toast";
import { StudentDashboard } from "@/features/student/StudentDashboard";
import { ModulesPage } from "@/features/student/ModulesPage";
import { ModulePage } from "@/features/student/ModulePage";
import { ProgressPage } from "@/features/student/ProgressPage";
import { LessonPlayer } from "@/features/student/lesson/LessonPlayer";
import { TeacherDashboard } from "@/features/teacher/TeacherDashboard";
import { StudentDetail } from "@/features/teacher/StudentDetail";

// HashRouter: las rutas viven tras "#/", así funciona en cualquier hosting estático.
export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path={PATHS.login} element={<PublicOnly><LoginPage mode="login" /></PublicOnly>} />
          <Route path={PATHS.register} element={<PublicOnly><LoginPage mode="register" /></PublicOnly>} />

          <Route
            path={PATHS.student}
            element={
              <RequireRole role="student">
                <AppShell />
              </RequireRole>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="modulos" element={<ModulesPage />} />
            <Route path="modulos/:moduleId" element={<ModulePage />} />
            <Route path="modulos/:moduleId/:lessonId" element={<LessonPlayer />} />
            <Route path="progreso" element={<ProgressPage />} />
            <Route path="repaso" element={<ReviewPage />} />
            <Route path="cuenta" element={<AccountPage />} />
          </Route>

          <Route
            path={PATHS.teacher}
            element={
              <RequireRole role="teacher">
                <AppShell />
              </RequireRole>
            }
          >
            <Route index element={<TeacherDashboard />} />
            <Route path="estudiantes/:studentId" element={<StudentDetail />} />
            <Route path="cuenta" element={<AccountPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
