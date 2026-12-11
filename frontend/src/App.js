import "./App.css";

import React, { useEffect, useMemo } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useSelector } from "react-redux";

import AppShell from "./components/layout/AppShell";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/dashboard/Dashboard";
import ProjectList from "./components/project/ProjectList";
import DepartmentList from "./components/department/DepartmentList";
import OperationsHub from "./components/operations/OperationsHub";
import Reports from "./components/reports/Reports";
import NotificationStack from "./components/NotificationStack";
import ErrorBoundary from "./components/common/ErrorBoundary";

const BRAND = "OrbitView";

export const PRIVATE_ROUTES = [
  {
    path: "/",
    element: <Dashboard />,
    title: "Strategic overview",
    exact: true,
    roles: null,
  },
  {
    path: "/projects",
    element: <ProjectList />,
    title: "Project List",
    roles: null,
  },
  {
    path: "/departments",
    element: <DepartmentList />,
    title: "Departments",
    roles: null,
  },
  {
    path: "/operations",
    element: <OperationsHub />,
    title: "Operations",
    roles: null,
  },
  {
    path: "/reports",
    element: <Reports />,
    title: "Reports",
    roles: null,
  },
];

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "");

const normalizePath = (path) => {
  if (!path) {
    return "/";
  }

  const normalized = String(path).trim();

  if (normalized === "/") {
    return "/";
  }

  return normalized.replace(/\/+$/, "");
};

const useDocumentTitle = (isAuthenticated) => {
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      document.title = `${BRAND} — Sign in`;
      return;
    }

    const currentPath = normalizePath(location.pathname);

    const currentRoute = PRIVATE_ROUTES.find(
      (route) => normalizePath(route.path) === currentPath
    );

    document.title = currentRoute
      ? `${currentRoute.title} · ${BRAND}`
      : BRAND;
  }, [location.pathname, isAuthenticated]);
};

const routesForRole = (role) => {
  const normalizedRole = normalizeRole(role);

  return PRIVATE_ROUTES.filter((route) => {
    if (!Array.isArray(route.roles) || route.roles.length === 0) {
      return true;
    }

    return route.roles.some(
      (allowedRole) =>
        normalizeRole(allowedRole) === normalizedRole
    );
  });
};

const PublicRoutes = () => (
  <Routes>
    <Route
      path="/register"
      element={<Register />}
    />

    <Route
      path="*"
      element={<Login />}
    />
  </Routes>
);

const PrivateRoutes = ({ role }) => {
  const routes = useMemo(
    () => routesForRole(role),
    [role]
  );

  return (
    <AppShell>
      <Routes>
        {routes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={route.element}
          />
        ))}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />
      </Routes>
    </AppShell>
  );
};

const ApplicationRoutes = () => {
  const token = useSelector(
    (state) => state.auth?.token
  );

  const role = useSelector(
    (state) => state.auth?.user?.role
  );

  const isAuthenticated = Boolean(token);

  useDocumentTitle(isAuthenticated);

  return (
    <>
      <NotificationStack />

      {isAuthenticated ? (
        <PrivateRoutes role={role} />
      ) : (
        <PublicRoutes />
      )}
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ApplicationRoutes />
      </Router>
    </ErrorBoundary>
  );
}

export default App;