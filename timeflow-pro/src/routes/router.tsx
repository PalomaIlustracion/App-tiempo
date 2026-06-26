import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoginPage } from "@/components/auth/LoginPage";
import { RegisterPage } from "@/components/auth/RegisterPage";
import { ForgotPasswordPage } from "@/components/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "@/components/auth/ResetPasswordPage";
import { DashboardPage } from "@/components/dashboard/Dashboard";
import { ProjectsPage } from "@/components/projects/ProjectsPage";
import { SessionsPage } from "@/components/sessions/SessionsPage";
import { CalendarPage } from "@/components/calendar/CalendarPage";
import { StatisticsPage } from "@/components/statistics/StatisticsPage";
import { GoalsPage } from "@/components/goals/GoalsPage";
import { TagsPage } from "@/components/tags/TagsPage";
import { SettingsPage } from "@/components/settings/SettingsPage";
import { TimerPage } from "@/components/timer/TimerPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/registro", element: <RegisterPage /> },
  { path: "/recuperar-contrasena", element: <ForgotPasswordPage /> },
  { path: "/restablecer-contrasena", element: <ResetPasswordPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "proyectos", element: <ProjectsPage /> },
      { path: "sesiones", element: <SessionsPage /> },
      { path: "calendario", element: <CalendarPage /> },
      { path: "estadisticas", element: <StatisticsPage /> },
      { path: "objetivos", element: <GoalsPage /> },
      { path: "etiquetas", element: <TagsPage /> },
      { path: "ajustes", element: <SettingsPage /> },
      { path: "timer", element: <TimerPage /> }
    ]
  }
]);
