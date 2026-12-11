import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api, { getErrorMessage } from "../../services/api";
import "./Dashboard.css";
import "./DashboardProjectsEnhanced.css";

const REFRESH_INTERVAL = 30000;

const STATUS_CONFIG = [
  {
    key: "ACTIVE",
    label: "Active",
    colorClass: "status-active",
  },
  {
    key: "PLANNING",
    label: "Planning",
    colorClass: "status-planning",
  },
  {
    key: "ON_HOLD",
    label: "On Hold",
    colorClass: "status-hold",
  },
  {
    key: "COMPLETED",
    label: "Completed",
    colorClass: "status-completed",
  },
  {
    key: "CANCELLED",
    label: "Cancelled",
    colorClass: "status-cancelled",
  },
];

function unwrap(response) {
  return response?.data ?? response ?? {};
}

function toArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.content)) {
    return value.content;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  if (Array.isArray(value?.projects)) {
    return value.projects;
  }

  if (Array.isArray(value?.data)) {
    return value.data;
  }

  return [];
}

function getProjectName(project) {
  return (
    project?.title ||
    project?.name ||
    project?.projectName ||
    "Untitled Project"
  );
}

function getDepartmentName(project) {
  if (typeof project?.department === "string") {
    return project.department;
  }

  return (
    project?.department?.name ||
    project?.departmentName ||
    "Unassigned"
  );
}

function getProjectStatus(project) {
  return String(
    project?.status ||
      project?.projectStatus ||
      "PLANNING"
  ).toUpperCase();
}

function getProjectBudget(project) {
  const value =
    project?.budget ??
    project?.totalBudget ??
    project?.allocatedBudget ??
    0;

  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function formatCurrency(value) {
  const number = Number(value) || 0;

  return `₹${number.toLocaleString("en-IN")}`;
}

function formatCompactCurrency(value) {
  const number = Number(value) || 0;

  if (number >= 10000000) {
    return `₹${(number / 10000000).toFixed(1)} Cr`;
  }

  if (number >= 100000) {
    return `₹${(number / 100000).toFixed(1)} L`;
  }

  if (number >= 1000) {
    return `₹${(number / 1000).toFixed(1)} K`;
  }

  return formatCurrency(number);
}

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusLabel(status) {
  const normalized = String(status)
    .replace(/-/g, "_")
    .toUpperCase();

  const match = STATUS_CONFIG.find(
    (item) => item.key === normalized
  );

  if (match) {
    return match.label;
  }

  return String(status)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusConfig(status) {
  const normalized = String(status)
    .replace(/-/g, "_")
    .toUpperCase();

  return (
    STATUS_CONFIG.find(
      (item) => item.key === normalized
    ) || STATUS_CONFIG[1]
  );
}

function getInitials(value = "User") {
  return (
    String(value)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "GOOD MORNING";
  }

  if (hour < 18) {
    return "GOOD AFTERNOON";
  }

  return "GOOD EVENING";
}

function getStatusCounts(projects) {
  return STATUS_CONFIG.reduce((result, status) => {
    result[status.key] = projects.filter(
      (project) =>
        getProjectStatus(project) === status.key
    ).length;

    return result;
  }, {});
}

function getProjectTimeline(project) {
  const start =
    project?.startDate ||
    project?.start ||
    project?.fromDate;

  const end =
    project?.endDate ||
    project?.end ||
    project?.toDate;

  if (!start && !end) {
    return "Timeline not available";
  }

  return `${formatDate(start)} → ${formatDate(end)}`;
}

function getProgress(status) {
  switch (status) {
    case "COMPLETED":
      return 100;

    case "ACTIVE":
      return 70;

    case "PLANNING":
      return 25;

    case "ON_HOLD":
      return 45;

    case "CANCELLED":
      return 100;

    default:
      return 40;
  }
}

export default function Dashboard() {
  const navigate = useNavigate();

  /*
   * IMPORTANT:
   * authSlice stores username and role inside state.auth.user.
   */
  const username = useSelector(
    (state) => state.auth?.user?.username || "User"
  );

  const role = useSelector(
    (state) => state.auth?.user?.role || "PROJECT_MANAGER"
  );

  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    totalDepartments: 0,
    totalBudget: 0,
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [projectSearch, setProjectSearch] = useState("");

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      /*
       * Projects are loaded independently.
       * A failure in statistics or departments will not hide
       * the actual project data from the dashboard.
       */
      try {
        const projectsResponse =
          await api.get("/projects");

        const projectData =
          unwrap(projectsResponse);

        const normalizedProjects =
          toArray(projectData);

        setProjects(
          Array.isArray(normalizedProjects)
            ? normalizedProjects
            : []
        );
      } catch (projectError) {
        console.error(
          "Unable to load projects:",
          projectError
        );

        setProjects([]);

        setError(
          getErrorMessage(
            projectError,
            "Unable to load projects."
          )
        );
      }

      /*
       * Dashboard statistics are loaded independently.
       */
      try {
        const statsResponse =
          await api.get("/stats/dashboard");

        const statsData =
          unwrap(statsResponse);

        setStats({
          totalProjects: Number(
            statsData?.totalProjects ?? 0
          ),
          activeProjects: Number(
            statsData?.activeProjects ?? 0
          ),
          totalDepartments: Number(
            statsData?.totalDepartments ?? 0
          ),
          totalBudget: Number(
            statsData?.totalBudget ?? 0
          ),
        });
      } catch (statsError) {
        console.error(
          "Unable to load dashboard statistics:",
          statsError
        );
      }

      /*
       * Departments are kept as an independent request so the
       * dashboard can continue rendering project information
       * even if department data is temporarily unavailable.
       */
      try {
        await api.get("/departments");
      } catch (departmentError) {
        console.error(
          "Unable to load departments:",
          departmentError
        );
      }

      setLoading(false);
      setRefreshing(false);
    },
    []
  );

  useEffect(() => {
    loadDashboard();

    const interval = window.setInterval(() => {
      loadDashboard(true);
    }, REFRESH_INTERVAL);

    return () => {
      window.clearInterval(interval);
    };
  }, [loadDashboard]);

  const statusCounts = useMemo(
    () => getStatusCounts(projects),
    [projects]
  );

  const dashboardProjectTotal =
    projects.length > 0
      ? projects.length
      : Number(stats.totalProjects) || 0;

  const displayProjects = useMemo(() => {
    const query = projectSearch.trim().toLowerCase();

    if (!query) {
      return projects.slice(0, 6);
    }

    return projects
      .filter((project) => {
        const searchableText = [
          getProjectName(project),
          getDepartmentName(project),
          getStatusLabel(getProjectStatus(project)),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      })
      .slice(0, 6);
  }, [projects, projectSearch]);

  const budgetUsed = useMemo(
    () =>
      projects.reduce(
        (total, project) =>
          total + getProjectBudget(project),
        0
      ),
    [projects]
  );

  const departmentBudgets = useMemo(() => {
    const result = {};

    projects.forEach((project) => {
      const department = getDepartmentName(project);

      if (!result[department]) {
        result[department] = 0;
      }

      result[department] += getProjectBudget(project);
    });

    return Object.entries(result)
      .map(([name, budget]) => ({
        name,
        budget,
      }))
      .sort((a, b) => b.budget - a.budget)
      .slice(0, 4);
  }, [projects]);

  const maxDepartmentBudget = useMemo(
    () =>
      Math.max(
        ...departmentBudgets.map(
          (item) => item.budget
        ),
        1
      ),
    [departmentBudgets]
  );

  const utilization =
    stats.totalBudget > 0
      ? Math.min(
          100,
          Math.round(
            (budgetUsed / stats.totalBudget) * 100
          )
        )
      : 0;

  const formattedRole = String(role)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  const formattedToday = new Date().toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  const handleRefresh = () => {
    loadDashboard(true);
  };

  const handleClearSearch = () => {
    setProjectSearch("");
  };

  return (
    <main className="ov-dashboard">
      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <section className="ov-dashboard-heading">
        <div className="ov-heading-copy">
          <span className="ov-heading-kicker">
            ORGANIZATION OVERVIEW
          </span>

          <h1>Dashboard</h1>

          <p>
            Monitor projects, departments, resources and
            organizational performance.
          </p>
        </div>

        <div className="ov-heading-actions">
          <span className="ov-live-pill">
            <span className="ov-live-dot" />
            Live Data
          </span>

          <button
            type="button"
            className="ov-refresh"
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label="Refresh dashboard"
          >
            <span
              className={
                refreshing ? "ov-refresh-spin" : ""
              }
            >
              ↻
            </span>

            {refreshing ? "Refreshing" : "Refresh"}
          </button>
        </div>
      </section>

      {/* =====================================================
          ERROR STATE
      ====================================================== */}

      {error && (
        <div
          className="ov-dashboard-error"
          role="alert"
        >
          <span className="error-symbol">!</span>

          <div className="dashboard-error-content">
            <strong>Unable to load dashboard</strong>

            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={() => loadDashboard()}
          >
            Retry
          </button>
        </div>
      )}

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="ov-dashboard-hero">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="hero-grid" />

        <div className="hero-main">
          <span className="hero-greeting">
            {getGreeting()} 👋
          </span>

          <h2>
            Welcome back, <span>{username}!</span>
          </h2>

          <p>
            Here&apos;s what&apos;s happening across your
            organization today.
          </p>

          <div className="hero-quote">
            <div className="quote-icon">“</div>

            <div>
              <strong>
                A goal without a plan is just a wish.
              </strong>

              <small>
                — Antoine de Saint-Exupéry
              </small>
            </div>
          </div>
        </div>

        <div className="hero-meta">
          <div className="hero-meta-card">
            <span className="hero-meta-icon">
              ▣
            </span>

            <div>
              <small>Today</small>
              <strong>{formattedToday}</strong>
            </div>
          </div>

          <div className="hero-meta-card">
            <span className="hero-meta-icon online">
              ●
            </span>

            <div>
              <small>System Status</small>
              <strong>Online</strong>
            </div>
          </div>

          <div className="hero-meta-card">
            <span className="hero-meta-icon">
              ♙
            </span>

            <div>
              <small>Role</small>
              <strong>{formattedRole}</strong>
            </div>
          </div>
        </div>

        <div className="hero-message">
          <small>
            ORGANIZATIONAL CONTROL CENTER
          </small>

          <strong>
            Turn Plans
            <span>Into Progress</span>
          </strong>

          <div className="hero-arrow">↗</div>

          <label>PLAN · EXECUTE · ACHIEVE</label>
        </div>
      </section>

      {/* =====================================================
          KPI CARDS
      ====================================================== */}

      <section
        className="ov-kpi-grid"
        aria-label="Dashboard statistics"
      >
        <article
          className="ov-kpi-card kpi-blue"
          data-testid="total-projects-card"
        >
          <div className="kpi-header">
            <span className="kpi-icon">□</span>

            <span className="kpi-badge">
              LIVE
            </span>
          </div>

          <strong
            className="kpi-value"
            data-testid="dashboard-total-projects"
          >
            {loading ? "—" : stats.totalProjects}
          </strong>

          <span className="kpi-title">
            TOTAL PROJECTS
          </span>

          <p>All registered initiatives</p>

          <div className="kpi-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </article>

        <article
          className="ov-kpi-card kpi-green"
          data-testid="active-projects-card"
        >
          <div className="kpi-header">
            <span className="kpi-icon">♙</span>

            <span className="kpi-badge">
              ACTIVE
            </span>
          </div>

          <strong
            className="kpi-value"
            data-testid="dashboard-active-projects"
          >
            {loading ? "—" : stats.activeProjects}
          </strong>

          <span className="kpi-title">
            ACTIVE PROJECTS
          </span>

          <p>Currently running initiatives</p>

          <div className="kpi-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </article>

        <article
          className="ov-kpi-card kpi-yellow"
          data-testid="departments-card"
        >
          <div className="kpi-header">
            <span className="kpi-icon">▤</span>

            <span className="kpi-badge">
              ORG
            </span>
          </div>

          <strong
            className="kpi-value"
            data-testid="dashboard-total-departments"
          >
            {loading ? "—" : stats.totalDepartments}
          </strong>

          <span className="kpi-title">
            DEPARTMENTS
          </span>

          <p>Organizational units</p>

          <div className="kpi-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </article>

        <article
          className="ov-kpi-card kpi-pink"
          data-testid="budget-card"
        >
          <div className="kpi-header">
            <span className="kpi-icon">₹</span>

            <span className="kpi-badge">
              FY 2026
            </span>
          </div>

          <strong
            className="kpi-value budget-kpi"
            data-testid="dashboard-total-budget"
          >
            {loading
              ? "—"
              : formatCompactCurrency(
                  stats.totalBudget
                )}
          </strong>

          <span className="kpi-title">
            TOTAL BUDGET
          </span>

          <p>
            Allocated organizational funds
          </p>

          <div className="kpi-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </article>
      </section>

      {/* =====================================================
          ANALYTICS GRID
      ====================================================== */}

      <section className="ov-dashboard-grid">
        {/* ===================================================
            PROJECT STATUS
        ==================================================== */}

        <article className="ov-card status-card">
          <div className="card-heading">
            <div className="card-heading-left">
              <span className="section-icon blue-icon">
                ◉
              </span>

              <div>
                <span className="section-kicker">
                  PROJECT HEALTH
                </span>

                <h2>
                  Project Status Overview
                </h2>

                <p>
                  Live distribution of project
                  statuses
                </p>
              </div>
            </div>

            <button
              type="button"
              className="period-button"
              aria-label="Current dashboard period"
            >
              This Month <span>⌄</span>
            </button>
          </div>

          <div className="status-content status-content-enhanced">

            <div className="status-overview-main">

              <div className="status-chart">
                <div
                  className="donut-chart"
                  style={{
                    "--active-percent":
                      dashboardProjectTotal > 0
                        ? `${
                            (statusCounts.ACTIVE /
                              dashboardProjectTotal) *
                            100
                          }%`
                        : "0%",
                  }}
                >
                  <div className="donut-center">
                    <strong
                      className="donut-total"
                      data-project-total={dashboardProjectTotal}
                      aria-label={`${dashboardProjectTotal} Projects`}
                    />
                    <span>
                      Projects
                    </span>
                  </div>
                </div>
              </div>

              <div className="status-details">
                {STATUS_CONFIG.map((status) => {
                  const count =
                    statusCounts[status.key] || 0;

                  const percentage =
                    dashboardProjectTotal > 0
                      ? Math.round(
                          (count /
                            dashboardProjectTotal) *
                            100
                        )
                      : 0;

                  return (
                    <div
                      className="status-row"
                      key={status.key}
                    >
                      <div className="status-name">
                        <span
                          className={`status-dot ${status.colorClass}`}
                        />

                        <span>
                          {status.label}
                        </span>
                      </div>

                      <strong
                        data-status-count={
                          status.key
                        }
                      >
                        {count}
                      </strong>

                      <small>
                        {percentage}%
                      </small>
                    </div>
                  );
                })}
              </div>

            </div>

            <div className="dashboard-projects-section">

              <div className="dashboard-projects-section-header">

                <div>
                  <span className="section-kicker">
                    LIVE PORTFOLIO
                  </span>

                  <h3>
                    My Projects
                  </h3>

                  <p>
                    Your latest projects and their current status
                  </p>
                </div>

                <button
                  type="button"
                  className="text-action"
                  onClick={() =>
                    navigate("/projects")
                  }
                >
                  View All →
                </button>

              </div>

              {loading ? (
                <div className="dashboard-projects-loading">
                  <span className="project-loading-spinner" />
                  Loading projects...
                </div>
              ) : displayProjects.length > 0 ? (
                <div className="dashboard-project-cards">

                  {displayProjects
                    .slice(0, 5)
                    .map((project, index) => {
                      const status =
                        getProjectStatus(project);

                      const statusConfig =
                        getStatusConfig(status);

                      return (
                        <button
                          type="button"
                          className="dashboard-project-card"
                          key={
                            project?.id ??
                            project?.projectId ??
                            `${getProjectName(
                              project
                            )}-${index}`
                          }
                          onClick={() =>
                            navigate("/projects")
                          }
                        >
                          <span className="dashboard-project-avatar">
                            {getInitials(
                              getProjectName(project)
                            )}
                          </span>

                          <span className="dashboard-project-card-info">
                            <strong>
                              {getProjectName(project)}
                            </strong>

                            <small>
                              {getDepartmentName(project)}
                            </small>
                          </span>

                          <span
                            className={`dashboard-project-status ${statusConfig.colorClass}`}
                          >
                            <i />
                            {getStatusLabel(status)}
                          </span>

                          <span className="dashboard-project-card-budget">
                            {formatCompactCurrency(
                              getProjectBudget(project)
                            )}
                          </span>
                        </button>
                      );
                    })}

                </div>
              ) : (
                <div className="dashboard-projects-empty">

                  <div className="dashboard-project-empty-icon">
                    +
                  </div>

                  <div>
                    <strong>
                      No projects available
                    </strong>

                    <span>
                      Initiate a project to see it appear in your dashboard.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/projects")
                    }
                  >
                    + Initiate Project
                  </button>

                </div>
              )}

            </div>

          </div>
        </article>

        {/* ===================================================
            RECENT ACTIVITY
        ==================================================== */}

        <article className="ov-card activity-card">
          <div className="card-heading">
            <div className="card-heading-left">
              <span className="section-icon purple-icon">
                ◷
              </span>

              <div>
                <span className="section-kicker">
                  WORKSPACE
                </span>

                <h2>Recent Activity</h2>

                <p>
                  Latest organization activity
                </p>
              </div>
            </div>

            <button
              type="button"
              className="text-action"
              onClick={() =>
                navigate("/reports")
              }
            >
              View All
            </button>
          </div>

          <div className="activity-list">
            {displayProjects.length > 0 ? (
              displayProjects
                .slice(0, 4)
                .map((project, index) => (
                  <div
                    className="activity-item"
                    key={
                      project?.id ??
                      project?.projectId ??
                      `${getProjectName(
                        project
                      )}-${index}`
                    }
                  >
                    <span
                      className={`activity-icon activity-${index}`}
                    >
                      {index === 0
                        ? "+"
                        : index === 1
                        ? "♙"
                        : index === 2
                        ? "▤"
                        : "✓"}
                    </span>

                    <div>
                      <strong>
                        Project &quot;
                        {getProjectName(project)}
                        &quot; updated
                      </strong>

                      <small>
                        {getDepartmentName(
                          project
                        )}{" "}
                        ·{" "}
                        {getStatusLabel(
                          getProjectStatus(
                            project
                          )
                        )}
                      </small>
                    </div>

                    <span className="activity-time">
                      Live
                    </span>
                  </div>
                ))
            ) : (
              <>
                <div className="activity-item">
                  <span className="activity-icon activity-0">
                    +
                  </span>

                  <div>
                    <strong>
                      Workspace initialized
                    </strong>

                    <small>
                      Your project workspace
                      is ready.
                    </small>
                  </div>

                  <span className="activity-time">
                    Now
                  </span>
                </div>

                <div className="activity-item">
                  <span className="activity-icon activity-1">
                    ✓
                  </span>

                  <div>
                    <strong>
                      System services online
                    </strong>

                    <small>
                      All connected services
                      are operating.
                    </small>
                  </div>

                  <span className="activity-time">
                    Live
                  </span>
                </div>
              </>
            )}
          </div>
        </article>

        {/* ===================================================
            QUICK ACTIONS
        ==================================================== */}

        <article className="ov-card quick-card">
          <div className="card-heading compact-heading">
            <div className="card-heading-left">
              <span className="section-icon orange-icon">
                ϟ
              </span>

              <div>
                <span className="section-kicker">
                  WORKSPACE
                </span>

                <h2>Quick Actions</h2>
              </div>
            </div>
          </div>

          <div className="quick-actions-grid">
            <button
              type="button"
              className="quick-action blue-action"
              onClick={() =>
                navigate("/projects")
              }
            >
              <span>+</span>

              <div>
                <strong>
                  New Project
                </strong>

                <small>
                  Start a new initiative
                </small>
              </div>

              <b>→</b>
            </button>

            <button
              type="button"
              className="quick-action green-action"
              onClick={() =>
                navigate("/departments")
              }
            >
              <span>▦</span>

              <div>
                <strong>
                  Add Department
                </strong>

                <small>
                  Create an organizational
                  unit
                </small>
              </div>

              <b>→</b>
            </button>

            <button
              type="button"
              className="quick-action purple-action"
              onClick={() =>
                navigate("/operations")
              }
            >
              <span>♙</span>

              <div>
                <strong>
                  Assign Resource
                </strong>

                <small>
                  Manage project resources
                </small>
              </div>

              <b>→</b>
            </button>

            <button
              type="button"
              className="quick-action orange-action"
              onClick={() =>
                navigate("/reports")
              }
            >
              <span>▤</span>

              <div>
                <strong>
                  Global Report
                </strong>

                <small>
                  Review organizational
                  insights
                </small>
              </div>

              <b>→</b>
            </button>
          </div>
        </article>

        {/* ===================================================
            BUDGET UTILIZATION
        ==================================================== */}

        <article className="ov-card budget-card">
          <div className="card-heading">
            <div className="card-heading-left">
              <span className="section-icon cyan-icon">
                ◔
              </span>

              <div>
                <span className="section-kicker">
                  FINANCIAL OVERVIEW
                </span>

                <h2>
                  Budget Utilization
                </h2>

                <p>
                  Department-wise budget usage
                </p>
              </div>
            </div>

            <button
              type="button"
              className="text-action"
              onClick={() =>
                navigate("/reports")
              }
            >
              View Details
            </button>
          </div>

          <div className="budget-summary">
            <div>
              <strong>
                {formatCurrency(
                  stats.totalBudget
                )}
              </strong>

              <span>
                Total Allocated Budget
              </span>
            </div>

            <div className="budget-percent">
              <strong>
                {utilization}%
              </strong>

              <span>Utilized</span>
            </div>
          </div>

          <div className="budget-track">
            <span
              style={{
                width: `${utilization}%`,
              }}
            />
          </div>

          <div className="budget-list">
            {departmentBudgets.length > 0 ? (
              departmentBudgets.map(
                (item, index) => {
                  const departmentPercentage =
                    stats.totalBudget > 0
                      ? Math.round(
                          (item.budget /
                            stats.totalBudget) *
                            100
                        )
                      : 0;

                  const relativeWidth =
                    maxDepartmentBudget > 0
                      ? Math.max(
                          8,
                          Math.round(
                            (item.budget /
                              maxDepartmentBudget) *
                              100
                          )
                        )
                      : 8;

                  return (
                    <div
                      className="budget-row"
                      key={item.name}
                    >
                      <div className="budget-dept">
                        <span
                          className={`budget-dot budget-dot-${index}`}
                        />

                        <div className="budget-dept-copy">
                          <strong>
                            {item.name}
                          </strong>

                          <span className="budget-mini-track">
                            <i
                              style={{
                                width: `${relativeWidth}%`,
                              }}
                            />
                          </span>
                        </div>
                      </div>

                      <strong>
                        {formatCurrency(
                          item.budget
                        )}
                      </strong>

                      <span>
                        {departmentPercentage}%
                      </span>
                    </div>
                  );
                }
              )
            ) : (
              <div className="budget-empty">
                No department budget data
                available.
              </div>
            )}
          </div>
        </article>
      </section>

      {/* =====================================================
          PROJECT LIST
      ====================================================== */}

      <section className="ov-card project-list-card">
        <div className="project-list-heading">
          <div className="card-heading-left">
            <span className="section-icon blue-icon">
              ▤
            </span>

            <div>
              <span className="section-kicker">
                PORTFOLIO
              </span>

              <h2>Project List</h2>

              <p>
                Current initiatives across the
                organization
              </p>
            </div>
          </div>

          <div className="project-list-actions">
            <label
              className="project-search"
              htmlFor="dashboard-project-search"
            >
              <span>⌕</span>

              <input
                id="dashboard-project-search"
                type="search"
                value={projectSearch}
                onChange={(event) =>
                  setProjectSearch(
                    event.target.value
                  )
                }
                placeholder="Search projects..."
                aria-label="Search dashboard projects"
              />

              {projectSearch && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={handleClearSearch}
                  aria-label="Clear project search"
                >
                  ×
                </button>
              )}
            </label>

            <button
              type="button"
              className="view-all-button"
              onClick={() =>
                navigate("/projects")
              }
            >
              View All →
            </button>
          </div>
        </div>

        <div className="project-table-wrapper">
          <table className="project-table">
            <thead>
              <tr>
                <th>#</th>
                <th>PROJECT NAME</th>
                <th>DEPARTMENT</th>
                <th>STATUS</th>
                <th>TIMELINE</th>
                <th>BUDGET</th>
                <th>PROGRESS</th>
              </tr>
            </thead>

            <tbody>
              {displayProjects.length > 0 ? (
                displayProjects.map(
                  (project, index) => {
                    const status =
                      getProjectStatus(project);

                    const statusConfig =
                      getStatusConfig(status);

                    const progress =
                      getProgress(status);

                    return (
                      <tr
                        key={
                          project?.id ??
                          project?.projectId ??
                          `${getProjectName(
                            project
                          )}-${index}`
                        }
                      >
                        <td>
                          <span className="table-number">
                            {index + 1}
                          </span>
                        </td>

                        <td>
                          <div className="table-project">
                            <span className="project-avatar">
                              {getInitials(
                                getProjectName(
                                  project
                                )
                              )}
                            </span>

                            <div>
                              <strong>
                                {getProjectName(
                                  project
                                )}
                              </strong>

                              <small>
                                Project #
                                {project?.id ??
                                  index + 1}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="department-text">
                            {getDepartmentName(
                              project
                            )}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`table-status ${statusConfig.colorClass}`}
                          >
                            <span />
                            {getStatusLabel(
                              status
                            )}
                          </span>
                        </td>

                        <td>
                          <span className="timeline-text">
                            {getProjectTimeline(
                              project
                            )}
                          </span>
                        </td>

                        <td>
                          <strong className="budget-text">
                            {formatCurrency(
                              getProjectBudget(
                                project
                              )
                            )}
                          </strong>
                        </td>

                        <td>
                          <div className="progress-cell">
                            <div className="table-progress">
                              <span
                                style={{
                                  width: `${progress}%`,
                                }}
                              />
                            </div>

                            <small>
                              {progress}%
                            </small>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="empty-projects"
                  >
                    <div className="empty-project-icon">
                      □
                    </div>

                    <strong>
                      No projects initiated yet
                    </strong>

                    <span>
                      Create your first project
                      to start tracking
                      organizational progress.
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        navigate("/projects")
                      }
                    >
                      + Initiate Project
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <footer className="dashboard-footer">
        <span>
          OrbitView Enterprise · Project
          intelligence workspace
        </span>

        <span>
          <i />
          All systems operational
        </span>
      </footer>
    </main>
  );
}