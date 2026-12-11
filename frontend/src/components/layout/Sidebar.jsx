import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logout } from "../../store/slices/authSlice";


const Sidebar = ({ collapsed = false, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const role = user?.role || "RESOURCE_CONTRIBUTOR";

  const username = user?.username || "User";

  const initials = username
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();


  const formatRole = (value) => {
    return value
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };


  const handleNavigation = () => {
    if (onClose) {
      onClose();
    }
  };


  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");

    if (onClose) {
      onClose();
    }
  };


  const menuItems = [
    {
      label: "Dashboard",
      path: "/",
      icon: "⌂",
    },
    {
      label: "Projects",
      path: "/projects",
      icon: "▣",
    },
    {
      label: "Departments",
      path: "/departments",
      icon: "▦",
    },
    {
      label: "Operations",
      path: "/operations",
      icon: "◎",
    },
    {
      label: "Reports",
      path: "/reports",
      icon: "◫",
    },
  ];


  const shortcutItems = [
    {
      label: "Create Project",
      path: "/projects",
      icon: "+",
    },
    {
      label: "Add Department",
      path: "/departments",
      icon: "＋",
    },
    {
      label: "Assign Resource",
      path: "/operations",
      icon: "♙",
    },
    {
      label: "Global Report",
      path: "/operations",
      icon: "▤",
    },
  ];


  return (
    <aside
      className={`orbit-sidebar ${
        collapsed ? "orbit-sidebar-collapsed" : ""
      }`}
    >

      {/* =====================================================
          BRAND
          ===================================================== */}

      <div className="orbit-sidebar-brand">

        <NavLink
          to="/"
          className="orbit-sidebar-logo"
          onClick={handleNavigation}
        >
          <div className="orbit-logo-symbol">
            <span></span>
            <span></span>
            <span></span>
          </div>

          {!collapsed && (
            <div className="orbit-logo-text">
              <strong>OrbitView</strong>
              <small>ENTERPRISE EDITION</small>
            </div>
          )}
        </NavLink>

      </div>


      {/* =====================================================
          MAIN NAVIGATION
          ===================================================== */}

      <div className="orbit-sidebar-section">

        {!collapsed && (
          <div className="orbit-sidebar-section-title">
            WORKSPACE
          </div>
        )}

        <nav className="orbit-sidebar-nav">

          {menuItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === "/"}
              onClick={handleNavigation}
              className={({ isActive }) =>
                `orbit-sidebar-link ${
                  isActive ? "active" : ""
                }`
              }
              title={collapsed ? item.label : undefined}
            >

              <span className="orbit-sidebar-icon">
                {item.icon}
              </span>

              {!collapsed && (
                <>
                  <span className="orbit-sidebar-label">
                    {item.label}
                  </span>

                  {item.label === "Dashboard" && (
                    <span className="orbit-sidebar-active-dot" />
                  )}
                </>
              )}

            </NavLink>
          ))}

        </nav>

      </div>


      {/* =====================================================
          SHORTCUTS
          ===================================================== */}

      {!collapsed && (
        <div className="orbit-sidebar-section orbit-sidebar-shortcuts">

          <div className="orbit-sidebar-section-title">
            SHORTCUTS
          </div>

          <nav className="orbit-sidebar-nav">

            {shortcutItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.path}
                onClick={handleNavigation}
                className="orbit-sidebar-link orbit-shortcut-link"
              >

                <span className="orbit-sidebar-icon">
                  {item.icon}
                </span>

                <span className="orbit-sidebar-label">
                  {item.label}
                </span>

              </NavLink>
            ))}

          </nav>

        </div>
      )}


      {/* =====================================================
          SYSTEM STATUS
          ===================================================== */}

      {!collapsed && (
        <div className="orbit-sidebar-status">

          <div className="orbit-sidebar-status-header">

            <span className="orbit-status-indicator"></span>

            <span>All systems operational</span>

          </div>

          <div className="orbit-sidebar-status-line">
            <span>API</span>
            <strong>ONLINE</strong>
          </div>

          <div className="orbit-sidebar-status-line">
            <span>SECURITY</span>
            <strong>SECURE</strong>
          </div>

        </div>
      )}


      {/* =====================================================
          SPACER
          ===================================================== */}

      <div className="orbit-sidebar-spacer"></div>


      {/* =====================================================
          USER PROFILE
          ===================================================== */}

      <div className="orbit-sidebar-user">

        <div className="orbit-sidebar-avatar">
          {initials}
        </div>

        {!collapsed && (
          <div className="orbit-sidebar-user-info">

            <strong>
              {username}
            </strong>

            <span>
              {formatRole(role)}
            </span>

          </div>
        )}

        {!collapsed && (
          <button
            type="button"
            className="orbit-sidebar-logout"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
          >
            ↪
          </button>
        )}

      </div>


      {/* =====================================================
          FOOTER
          ===================================================== */}

      {!collapsed && (
        <div className="orbit-sidebar-footer">
          <span>OrbitView</span>
          <span>v1.0</span>
        </div>
      )}

    </aside>
  );
};


export default Sidebar;