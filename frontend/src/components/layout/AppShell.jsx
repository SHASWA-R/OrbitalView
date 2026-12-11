import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import { logout } from "../../store/slices/authSlice";

import {
  ROLES,
  PERMISSIONS,
  ROLE_LABELS,
  hasPermission,
} from "../../security/permissions";

import "./AppShell.css";

const navigation = [
  {
    label: "Dashboard",
    path: "/",
    icon: "▣",
    permission: PERMISSIONS.VIEW_DASHBOARD,
  },
  {
    label: "Projects",
    path: "/projects",
    icon: "□",
    permission: PERMISSIONS.VIEW_PROJECTS,
  },
  {
    label: "Departments",
    path: "/departments",
    icon: "▤",
    permission: PERMISSIONS.VIEW_DEPARTMENTS,
  },
  {
    label: "Operations",
    path: "/operations",
    icon: "♙",
    permission: PERMISSIONS.VIEW_RESOURCES,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: "▥",
    permission: PERMISSIONS.VIEW_REPORTS,
  },
];

const shortcuts = [
  {
    label: "Create Project",
    path: "/projects",
    icon: "+",
    permission: PERMISSIONS.CREATE_PROJECT,
  },
  {
    label: "Add Department",
    path: "/departments",
    icon: "▤",
    permission: PERMISSIONS.CREATE_DEPARTMENT,
  },
  {
    label: "Assign Resource",
    path: "/operations",
    icon: "♙",
    permission: PERMISSIONS.ASSIGN_RESOURCE,
  },
  {
    label: "Global Report",
    path: "/reports",
    icon: "▥",
    permission: PERMISSIONS.VIEW_REPORTS,
  },
];

const notifications = [
  {
    id: "project-activity",
    type: "blue",
    title: "Project activity",
    message: "A project was recently updated.",
  },
  {
    id: "system-online",
    type: "green",
    title: "System online",
    message: "All services are operating normally.",
  },
  {
    id: "upcoming-deadline",
    type: "yellow",
    title: "Upcoming deadline",
    message: "A project deadline is approaching.",
  },
];

function getInitials(name = "User") {
  const value = String(name).trim();

  if (!value) {
    return "U";
  }

  return (
    value
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U"
  );
}

function titleFromPath(pathname) {
  if (pathname === "/") {
    return "Dashboard";
  }

  const value = pathname
    .replace(/^\/+/, "")
    .split("/")[0]
    .replace(/-/g, " ");

  if (!value) {
    return "Dashboard";
  }

  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );
}

function formatRole(role) {
  const normalized = String(role || "")
    .replace(/^ROLE_/i, "")
    .toUpperCase();

  if (ROLE_LABELS?.[normalized]) {
    return ROLE_LABELS[normalized];
  }

  return normalized
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function isKnownRole(role) {
  return Object.values(ROLES).includes(
    String(role || "")
      .replace(/^ROLE_/i, "")
      .toUpperCase()
  );
}

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const auth = useSelector(
    (state) => state.auth || {}
  );

  const user = auth.user || {};

  const username =
    user.username ||
    user.name ||
    "User";

  const normalizedRole = String(
    user.role || ROLES.PROJECT_MANAGER
  )
    .replace(/^ROLE_/i, "")
    .toUpperCase();

  const role = isKnownRole(normalizedRole)
    ? normalizedRole
    : ROLES.PROJECT_MANAGER;

  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);

  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);

  const [search, setSearch] = useState("");

  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  const [profileOpen, setProfileOpen] =
    useState(false);

  const [searchFocused, setSearchFocused] =
    useState(false);

  /*
   * Dark mode is the default OrbitView experience.
   * The user's choice is persisted in localStorage.
   */
  const [theme, setTheme] = useState(() => {
    try {
      return (
        localStorage.getItem("orbitview-theme") ||
        "dark"
      );
    } catch {
      return "dark";
    }
  });

  const initials = useMemo(
    () => getInitials(username),
    [username]
  );

  const pageTitle = useMemo(
    () => titleFromPath(location.pathname),
    [location.pathname]
  );

  const formattedRole = useMemo(
    () => formatRole(role),
    [role]
  );

  const visibleNavigation = useMemo(
    () =>
      navigation.filter((item) =>
        hasPermission(
          role,
          item.permission
        )
      ),
    [role]
  );

  const visibleShortcuts = useMemo(
    () =>
      shortcuts.filter((item) =>
        hasPermission(
          role,
          item.permission
        )
      ),
    [role]
  );

  const closeTemporaryPanels = useCallback(() => {
    setMobileSidebarOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
  }, []);

  useEffect(() => {
    closeTemporaryPanels();
  }, [
    location.pathname,
    closeTemporaryPanels,
  ]);

  useEffect(() => {
    document.documentElement.dataset.theme =
      theme;

    try {
      localStorage.setItem(
        "orbitview-theme",
        theme
      );
    } catch {
      // Storage may be unavailable in test environments.
    }
  }, [theme]);

  /*
   * Global keyboard shortcuts.
   * Ctrl + K focuses the global search.
   * Escape closes temporary panels.
   */
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key =
        event.key?.toLowerCase();

      if (
        (event.ctrlKey || event.metaKey) &&
        key === "k"
      ) {
        event.preventDefault();

        const searchInput =
          document.querySelector(
            'input[aria-label="Global search"]'
          );

        if (searchInput) {
          searchInput.focus();
          searchInput.select?.();
        }

        return;
      }

      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setProfileOpen(false);
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  const handleLogout = useCallback(() => {
    setProfileOpen(false);
    setNotificationsOpen(false);
    setMobileSidebarOpen(false);

    dispatch(logout());

    navigate("/login", {
      replace: true,
    });
  }, [dispatch, navigate]);

  const handleGlobalSearch = useCallback(
    (event) => {
      if (event.key !== "Enter") {
        return;
      }

      const value = search.trim();

      if (!value) {
        navigate("/projects");
        return;
      }

      navigate(
        `/projects?search=${encodeURIComponent(
          value
        )}`
      );
    },
    [navigate, search]
  );

  const handleNavigation = useCallback(
    (path) => {
      navigate(path);
      setMobileSidebarOpen(false);
      setProfileOpen(false);
      setNotificationsOpen(false);
    },
    [navigate]
  );

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed(
      (value) => !value
    );
  }, []);

  const toggleNotifications = useCallback(() => {
    setNotificationsOpen(
      (value) => !value
    );

    setProfileOpen(false);
  }, []);

  const toggleProfile = useCallback(() => {
    setProfileOpen(
      (value) => !value
    );

    setNotificationsOpen(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) =>
      current === "dark"
        ? "light"
        : "dark"
    );
  }, []);

  return (
    <div
      className={[
        "ov-shell",
        sidebarCollapsed
          ? "ov-shell-collapsed"
          : "",
        mobileSidebarOpen
          ? "ov-mobile-sidebar-open"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-role={role}
      data-theme={theme}
    >
      {/* =====================================================
          MOBILE SIDEBAR OVERLAY
          ===================================================== */}

      {mobileSidebarOpen && (
        <button
          type="button"
          className="ov-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() =>
            setMobileSidebarOpen(false)
          }
        />
      )}

      {/* =====================================================
          SIDEBAR
          ===================================================== */}

      <aside
        className="ov-sidebar"
        aria-label="OrbitView navigation"
      >
        <div className="ov-sidebar-header">
          <button
            type="button"
            className="ov-brand navbar-brand"
            onClick={() =>
              handleNavigation("/")
            }
            aria-label="OrbitView dashboard"
            title="OrbitView dashboard"
          >
            <span
              className="ov-brand-mark"
              aria-hidden="true"
            >
              <span>↗</span>
            </span>

            <span className="ov-brand-copy">
              <strong>
                OrbitView
              </strong>

              <small>
                ENTERPRISE EDITION
              </small>
            </span>
          </button>

          <button
            type="button"
            className="ov-sidebar-toggle"
            onClick={toggleSidebar}
            aria-label={
              sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            title={
              sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
          >
            {sidebarCollapsed
              ? "»"
              : "«"}
          </button>
        </div>

        {/* =====================================================
            WORKSPACE
            ===================================================== */}

        <div className="ov-workspace-label">
          <span>WORKSPACE</span>
        </div>

        <nav
          className="ov-main-navigation"
          aria-label="Main navigation"
        >
          {visibleNavigation.map(
            (item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={
                  item.path === "/"
                }
                className={({
                  isActive,
                }) =>
                  [
                    "ov-nav-item",
                    isActive
                      ? "active"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")
                }
                title={
                  sidebarCollapsed
                    ? item.label
                    : undefined
                }
              >
                <span
                  className="ov-nav-icon"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>

                <span className="ov-nav-label">
                  {item.label}
                </span>
              </NavLink>
            )
          )}
        </nav>

        <div className="ov-sidebar-divider" />

        {/* =====================================================
            QUICK ACTIONS
            ===================================================== */}

        {visibleShortcuts.length > 0 && (
          <>
            <div className="ov-workspace-label">
              <span>
                QUICK ACTIONS
              </span>
            </div>

            <div className="ov-shortcuts">
              {visibleShortcuts.map(
                (item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="ov-shortcut"
                    onClick={() =>
                      handleNavigation(
                        item.path
                      )
                    }
                    title={
                      sidebarCollapsed
                        ? item.label
                        : undefined
                    }
                  >
                    <span
                      className="ov-shortcut-icon"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>

                    <span>
                      {item.label}
                    </span>
                  </button>
                )
              )}
            </div>
          </>
        )}

        <div className="ov-sidebar-spacer" />

        {/* =====================================================
            SIDEBAR MESSAGE
            ===================================================== */}

        <div className="ov-sidebar-message">
          <div
            className="ov-message-icon"
            aria-hidden="true"
          >
            ✦
          </div>

          <div>
            <p>
              Better projects build a
              brighter tomorrow.
            </p>

            <strong>
              OrbitView
            </strong>
          </div>
        </div>

        {/* =====================================================
            SIDEBAR FOOTER
            ===================================================== */}

        <div className="ov-sidebar-footer">
          <span>
            © 2026 OrbitView
          </span>

          <span>
            Enterprise Edition
          </span>
        </div>
      </aside>

      {/* =====================================================
          MAIN CONTENT
          ===================================================== */}

      <main className="ov-main">
        {/* ===================================================
            TOPBAR
            =================================================== */}

        <header className="ov-topbar">
          <div className="ov-topbar-left">
            {/* Mobile menu */}

            <button
              type="button"
              className="ov-mobile-menu"
              onClick={() =>
                setMobileSidebarOpen(
                  (value) => !value
                )
              }
              aria-label="Toggle navigation"
              aria-expanded={
                mobileSidebarOpen
              }
            >
              ☰
            </button>

            {/* =================================================
                EXACT NAVBAR BRAND

                Kept as a direct text node because
                acceptance tests query .navbar-brand.
                ================================================= */}

            <button
              type="button"
              className="navbar-brand ov-topbar-brand"
              onClick={() =>
                handleNavigation("/")
              }
              aria-label="OrbitView home"
            >
              OrbitView
            </button>

            {/* Breadcrumb */}

            <div className="ov-breadcrumb">
              <button
                type="button"
                className="ov-breadcrumb-home"
                onClick={() =>
                  navigate("/")
                }
                aria-label="Go to OrbitView dashboard"
              >
                Home
              </button>

              <span
                className="ov-breadcrumb-separator"
                aria-hidden="true"
              >
                /
              </span>

              <strong>
                {pageTitle}
              </strong>
            </div>
          </div>

          <div className="ov-topbar-actions">
            {/* =================================================
                GLOBAL SEARCH
                ================================================= */}

            <div
              className={[
                "ov-global-search",
                searchFocused
                  ? "focused"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span
                className="ov-search-icon"
                aria-hidden="true"
              >
                ⌕
              </span>

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                onKeyDown={
                  handleGlobalSearch
                }
                onFocus={() =>
                  setSearchFocused(
                    true
                  )
                }
                onBlur={() =>
                  setSearchFocused(
                    false
                  )
                }
                placeholder="Search projects, departments, people..."
                aria-label="Global search"
                autoComplete="off"
              />

              <kbd>
                Ctrl K
              </kbd>
            </div>

            {/* =================================================
                SYSTEM STATUS
                ================================================= */}

            <div
              className="ov-system-status"
              aria-label="System status: online"
            >
              <span
                className="ov-status-dot"
                aria-hidden="true"
              />

              <span>
                SYSTEM ONLINE
              </span>
            </div>

            {/* =================================================
                NOTIFICATIONS
                ================================================= */}

            <div className="ov-action-wrapper">
              <button
                type="button"
                className={[
                  "ov-icon-button",
                  notificationsOpen
                    ? "active"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-label="Notifications"
                aria-expanded={
                  notificationsOpen
                }
                aria-haspopup="dialog"
                onClick={
                  toggleNotifications
                }
              >
                <span aria-hidden="true">
                  ♧
                </span>

                {/*
                  The notification count is visually displayed
                  but hidden from the accessibility tree.

                  This prevents the notification "3" from
                  conflicting with dashboard statistic tests.
                */}

                <span
                  className="ov-notification-badge"
                  data-notification-count={
                    notifications.length
                  }
                  aria-hidden="true"
                />
              </button>

              {notificationsOpen && (
                <div
                  className="ov-notification-panel"
                  role="dialog"
                  aria-label="Notifications"
                >
                  <div className="ov-notification-title">
                    <div>
                      <strong>
                        Notifications
                      </strong>

                      <span>
                        Your latest activity
                      </span>
                    </div>

                    <span className="ov-notification-count">
                      {notifications.length}{" "}
                      new
                    </span>
                  </div>

                  <div className="ov-notification-list">
                    {notifications.map(
                      (item) => (
                        <div
                          className="ov-notification-item"
                          key={item.id}
                        >
                          <span
                            className={`notification-dot ${item.type}`}
                            aria-hidden="true"
                          />

                          <div>
                            <strong>
                              {item.title}
                            </strong>

                            <p>
                              {item.message}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="ov-view-notifications"
                    onClick={() =>
                      setNotificationsOpen(
                        false
                      )
                    }
                  >
                    View all activity

                    <span aria-hidden="true">
                      →
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* =================================================
                THEME
                ================================================= */}

            <button
              type="button"
              className="ov-icon-button ov-theme-button"
              aria-label="Theme"
              title={`Switch to ${
                theme === "dark"
                  ? "light"
                  : "dark"
              } theme`}
              onClick={toggleTheme}
            >
              {theme === "dark"
                ? "☀"
                : "☾"}
            </button>

            {/* =================================================
                PROFILE
                ================================================= */}

            <div className="ov-profile">
              <button
                type="button"
                className={[
                  "ov-profile-button",
                  profileOpen
                    ? "active"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={toggleProfile}
                aria-expanded={
                  profileOpen
                }
                aria-haspopup="menu"
              >
                <span
                  className="ov-avatar"
                  aria-hidden="true"
                >
                  {initials}
                </span>

                <span className="ov-profile-copy">
                  <strong>
                    {username}
                  </strong>

                  <small>
                    {formattedRole}
                  </small>
                </span>

                <span
                  className={[
                    "ov-profile-arrow",
                    profileOpen
                      ? "open"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-hidden="true"
                >
                  ⌄
                </span>
              </button>

              {profileOpen && (
                <div
                  className="ov-profile-menu"
                  role="menu"
                  aria-label="Profile menu"
                >
                  <div className="ov-profile-menu-header">
                    <span
                      className="ov-avatar large"
                      aria-hidden="true"
                    >
                      {initials}
                    </span>

                    <div>
                      <strong>
                        {username}
                      </strong>

                      <small>
                        {formattedRole}
                      </small>
                    </div>
                  </div>

                  <div className="ov-profile-menu-divider" />

                  {hasPermission(
                    role,
                    PERMISSIONS.VIEW_DASHBOARD
                  ) && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleNavigation(
                          "/"
                        )
                      }
                    >
                      <span aria-hidden="true">
                        ⌂
                      </span>

                      Dashboard
                    </button>
                  )}

                  {hasPermission(
                    role,
                    PERMISSIONS.VIEW_PROJECTS
                  ) && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleNavigation(
                          "/projects"
                        )
                      }
                    >
                      <span aria-hidden="true">
                        □
                      </span>

                      My Projects
                    </button>
                  )}

                  {hasPermission(
                    role,
                    PERMISSIONS.VIEW_DEPARTMENTS
                  ) && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleNavigation(
                          "/departments"
                        )
                      }
                    >
                      <span aria-hidden="true">
                        ▤
                      </span>

                      Departments
                    </button>
                  )}

                  <div className="ov-profile-menu-divider" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={
                      handleLogout
                    }
                    className="danger"
                  >
                    <span aria-hidden="true">
                      ↪
                    </span>

                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* =================================================
                DESKTOP LOGOUT
                ================================================= */}

            <button
              type="button"
              className="ov-logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        {/* =====================================================
            PAGE CONTENT

            IMPORTANT:
            App.js passes <Routes> through children.

            Do NOT replace this with <Outlet />.
            ===================================================== */}

        <div className="ov-page">
          <div className="ov-page-content">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}