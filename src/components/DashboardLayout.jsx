import { useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./layouts/Navbar";
import Sidebar from "./layouts/Sidebar";
import {logout} from '../APIS/auth.api';


export default function DashboardLayout() {
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    localStorage.clear()
    navigate("/login", { replace: true });
  };
  const token = localStorage.getItem("token");
  
    if (!token) {
      return <Navigate to="/login" replace />;
    }

  return (
    <div
      className={`min-h-screen bg-page text-ink transition-colors ${darkMode ? "dark-theme" : ""}`}
    >
      <Sidebar
        activePath={location.pathname}
        onNavigate={(path) => navigate(path)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="min-h-screen md:ml-75">
        <Navbar
          onMenuClick={() => setMobileOpen(true)}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((previous) => !previous)}
          onLogout={handleLogout}
        />

        <main className="min-h-[calc(100vh-90px)] ">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

