import { useLang } from "@/i18n";
import { HashRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { PublicOnly, RequireRole } from "./guards";
import { LEARNING_ROLES } from "@/data/types";
import { PATHS } from "./paths";
import { AppShell } from "./layouts/AppShell";
import { PublicShell } from "./layouts/PublicChrome";
import { LearnIndex } from "@/features/learn/LearnIndex";
import { LearnModulePage } from "@/features/learn/LearnModulePage";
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
  // Al cambiar de idioma se vuelve a montar el árbol de rutas para que todo el texto se renueve.
  const { lang } = useLang();
  return (
    <AuthProvider>
      <ToastProvider>
      <HashRouter>
        <Routes key={lang}>
          <Route path="/" element={<LandingPage />} />
          <Route path={PATHS.learn} element={<PublicShell />}>
            <Route index element={<LearnIndex />} />
            <Route path=":moduleId" element={<LearnModulePage />} />
          </Route>
          <Route path={PATHS.login} element={<PublicOnly><LoginPage mode="login" /></PublicOnly>} />
          <Route path={PATHS.register} element={<PublicOnly><LoginPage mode="register" /></PublicOnly>} />

          <Route
            path={PATHS.student}
            element={
              <RequireRole role={LEARNING_ROLES}>
                <AppShell />
              </RequireRole>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="aprende" element={<LearnIndex />} />
            <Route path="aprende/:moduleId" element={<LearnModulePage />} />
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
