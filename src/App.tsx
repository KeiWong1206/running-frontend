import { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import ProfilePage from './pages/ProfilePage';
import BiomechanicsPage from './pages/BiomechanicsPage';
import ReportPage from './pages/ReportPage';
import ComparisonPage from './pages/ComparisonPage';
import TrainingPage from './pages/TrainingPage';
import TrackingPage from './pages/TrackingPage';
import KnowledgePage from './pages/KnowledgePage';
import TeamPage from './pages/TeamPage';
import { useAuthStore } from './store/useAuthStore';

function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}


export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Home />
          </RequireAuth>
        }
      />
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <ProfilePage />
          </RequireAuth>
        }
      />
      <Route
        path="/biomechanics"
        element={
          <RequireAuth>
            <BiomechanicsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/reports"
        element={
          <RequireAuth>
            <ReportPage />
          </RequireAuth>
        }
      />
      <Route
        path="/comparison"
        element={
          <RequireAuth>
            <ComparisonPage />
          </RequireAuth>
        }
      />
      <Route
        path="/suggestions"
        element={
          <RequireAuth>
            <TrainingPage />
          </RequireAuth>
        }
      />
      <Route
        path="/tracking"
        element={
          <RequireAuth>
            <TrackingPage />
          </RequireAuth>
        }
      />
      <Route
        path="/knowledge"
        element={
          <RequireAuth>
            <KnowledgePage />
          </RequireAuth>
        }
      />
      <Route
        path="/team"
        element={
          <RequireAuth>
            <TeamPage />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
