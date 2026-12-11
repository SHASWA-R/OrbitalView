import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";
import usePermissions from "../../hooks/usePermissions";

import "./Reports.css";

/* ------------------------------------------------------------------
   Status configuration
------------------------------------------------------------------- */

const STATUS_LABELS = {
  ACTIVE: "Active",
  PLANNING: "Planning",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

/* ------------------------------------------------------------------
   Error handling
------------------------------------------------------------------- */

const getErrorMessage = (error, fallback) => {
  const message =
    error?.response?.data?.message ??
    error?.response?.data?.error ??
    error?.response?.data;

  if (
    typeof message === "string" &&
    message.trim()
  ) {
    return message.trim();
  }

  if (
    typeof error?.message === "string" &&
    error.message.trim()
  ) {
    return error.message.trim();
  }

  return fallback;
};

/* ------------------------------------------------------------------
   Data normalization helpers
------------------------------------------------------------------- */

const normalizeStatus = (status) => {
  const value = String(status || "PLANNING")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  return STATUS_LABELS[value]
    ? value
    : "PLANNING";
};

const toArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.data)) {
    return value.data;
  }

  if (Array.isArray(value?.content)) {
    return value.content;
  }

  if (Array.isArray(value?.data?.content)) {
    return value.data.content;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  if (Array.isArray(value?.projects)) {
    return value.projects;
  }

  if (Array.isArray(value?.departments)) {
    return value.departments;
  }

  return [];
};

const getId = (item) =>
  item?.id ??
  item?.projectId ??
  item?.departmentId ??
  item?.userId ??
  null;

const getProjectName = (project) =>
  String(
    project?.title ??
      project?.name ??
      project?.projectName ??
      `Project ${getId(project) || ""}`
  ).trim();

const getDepartmentName = (department) =>
  String(
    department?.name ??
      department?.departmentName ??
      department?.code ??
      `Department ${getId(department) || ""}`
  ).trim();

const getBudget = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(getBudget(value));

const formatDate = (value) => {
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
};

/* ------------------------------------------------------------------
   Reports workspace
------------------------------------------------------------------- */

const Reports = () => {
  const { canViewReports } = usePermissions();

  const [projects, setProjects] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  /* ----------------------------------------------------------------
     Load live report data

     Uses the existing project and department APIs.
     No new backend endpoint is required for this workspace.
  ---------------------------------------------------------------- */

  const loadReports = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const [
          projectsResponse,
          departmentsResponse,
        ] = await Promise.all([
          api.get("/projects"),
          api.get("/departments"),
        ]);

        setProjects(
          toArray(projectsResponse?.data)
        );

        setDepartments(
          toArray(departmentsResponse?.data)
        );
      } catch (requestError) {
        setError(
          getErrorMessage(
            requestError,
            "Unable to load organizational reports. Please try again."
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  /* ----------------------------------------------------------------
     Initial data load
  ---------------------------------------------------------------- */

  useEffect(() => {
    if (canViewReports) {
      loadReports();
    } else {
      setLoading(false);
    }
  }, [
    canViewReports,
    loadReports,
  ]);

  /* ----------------------------------------------------------------
     Project status metrics
  ---------------------------------------------------------------- */

  const projectMetrics = useMemo(() => {
    const metrics = {
      total: projects.length,
      active: 0,
      planning: 0,
      onHold: 0,
      completed: 0,
      cancelled: 0,
    };

    projects.forEach((project) => {
      const status = normalizeStatus(
        project?.status
      );

      switch (status) {
        case "ACTIVE":
          metrics.active += 1;
          break;

        case "PLANNING":
          metrics.planning += 1;
          break;

        case "ON_HOLD":
          metrics.onHold += 1;
          break;

        case "COMPLETED":
          metrics.completed += 1;
          break;

        case "CANCELLED":
          metrics.cancelled += 1;
          break;

        default:
          break;
      }
    });

    return metrics;
  }, [projects]);

  /* ----------------------------------------------------------------
     Financial metrics
  ---------------------------------------------------------------- */

  const financialMetrics = useMemo(() => {
    const projectBudget = projects.reduce(
      (total, project) =>
        total +
        getBudget(
          project?.allocatedBudget
        ),
      0
    );

    const departmentBudget = departments.reduce(
      (total, department) =>
        total +
        getBudget(
          department?.totalAnnualBudget ??
            department?.annualBudget ??
            department?.budget
        ),
      0
    );

    const remainingBudget = departments.reduce(
      (total, department) =>
        total +
        getBudget(
          department?.remainingBudget ??
            department?.availableBudget ??
            department?.remaining
        ),
      0
    );

    const usedBudget = Math.max(
      departmentBudget - remainingBudget,
      0
    );

    const utilization =
      departmentBudget > 0
        ? Math.min(
            (usedBudget /
              departmentBudget) *
              100,
            100
          )
        : 0;

    return {
      projectBudget,
      departmentBudget,
      remainingBudget,
      usedBudget,
      utilization,
    };
  }, [
    projects,
    departments,
  ]);

  /* ----------------------------------------------------------------
     Status rows
  ---------------------------------------------------------------- */

  const statusRows = useMemo(
    () => [
      {
        key: "ACTIVE",
        label: "Active",
        value: projectMetrics.active,
      },
      {
        key: "PLANNING",
        label: "Planning",
        value: projectMetrics.planning,
      },
      {
        key: "ON_HOLD",
        label: "On Hold",
        value: projectMetrics.onHold,
      },
      {
        key: "COMPLETED",
        label: "Completed",
        value: projectMetrics.completed,
      },
      {
        key: "CANCELLED",
        label: "Cancelled",
        value: projectMetrics.cancelled,
      },
    ],
    [projectMetrics]
  );

  /* ----------------------------------------------------------------
     Print / export
  ---------------------------------------------------------------- */

  const handlePrint = () => {
    window.print();
  };

  /* ----------------------------------------------------------------
     Permission state
  ---------------------------------------------------------------- */

  if (!canViewReports) {
    return (
      <main className="reports-page">
        <section className="reports-empty-state">
          <div
            className="reports-empty-icon"
            aria-hidden="true"
          >
            !
          </div>

          <h1>
            Reports Access Restricted
          </h1>

          <p>
            Your current role does not have
            permission to view organizational
            reports.
          </p>
        </section>
      </main>
    );
  }

  /* ----------------------------------------------------------------
     Main Reports UI
  ---------------------------------------------------------------- */

  return (
    <main className="reports-page">
      {/* ==========================================================
          HEADER
      ========================================================== */}

      <header className="reports-header">
        <div>
          <div className="reports-eyebrow">
            ORGANIZATIONAL INTELLIGENCE
            <span />
          </div>

          <h1>Reports</h1>

          <p>
            Review project delivery,
            organizational budgets and
            portfolio performance from one
            centralized workspace.
          </p>
        </div>

        <div className="reports-header-actions">
          <button
            type="button"
            className="reports-secondary-button"
            onClick={() => loadReports(true)}
            disabled={
              loading || refreshing
            }
          >
            <span aria-hidden="true">
              ↻
            </span>

            {refreshing
              ? "Refreshing..."
              : "Refresh"}
          </button>

          <button
            type="button"
            className="reports-primary-button"
            onClick={handlePrint}
          >
            <span aria-hidden="true">
              ▣
            </span>

            Export Report
          </button>
        </div>
      </header>

      {/* ==========================================================
          ERROR ALERT
      ========================================================== */}

      {error && (
        <div
          className="reports-alert"
          role="alert"
        >
          <strong>
            Report loading failed
          </strong>

          <span>{error}</span>

          <button
            type="button"
            onClick={() => loadReports()}
          >
            Retry
          </button>
        </div>
      )}

      {/* ==========================================================
          LOADING STATE
      ========================================================== */}

      {loading ? (
        <section
          className="reports-loading"
          aria-live="polite"
        >
          <div
            className="reports-loader"
            aria-hidden="true"
          />

          <h2>
            Preparing organizational report
          </h2>

          <p>
            Collecting the latest project and
            department information...
          </p>
        </section>
      ) : (
        <>
          {/* ======================================================
              SUMMARY CARDS
          ====================================================== */}

          <section className="reports-summary-grid">
            <article className="report-summary-card">
              <div className="summary-card-top">
                <span
                  className="summary-icon project-icon"
                  aria-hidden="true"
                >
                  □
                </span>

                <span className="summary-label">
                  PORTFOLIO
                </span>
              </div>

              <strong>
                {projectMetrics.total}
              </strong>

              <h3>Total Projects</h3>

              <p>
                Registered organizational
                initiatives
              </p>
            </article>

            <article className="report-summary-card">
              <div className="summary-card-top">
                <span
                  className="summary-icon active-icon"
                  aria-hidden="true"
                >
                  ♟
                </span>

                <span className="summary-label">
                  DELIVERY
                </span>
              </div>

              <strong>
                {projectMetrics.active}
              </strong>

              <h3>Active Projects</h3>

              <p>
                Projects currently in execution
              </p>
            </article>

            <article className="report-summary-card">
              <div className="summary-card-top">
                <span
                  className="summary-icon department-icon"
                  aria-hidden="true"
                >
                  ▤
                </span>

                <span className="summary-label">
                  ORGANIZATION
                </span>
              </div>

              <strong>
                {departments.length}
              </strong>

              <h3>Departments</h3>

              <p>
                Organizational units in the
                system
              </p>
            </article>

            <article className="report-summary-card">
              <div className="summary-card-top">
                <span
                  className="summary-icon budget-icon"
                  aria-hidden="true"
                >
                  ₹
                </span>

                <span className="summary-label">
                  INVESTMENT
                </span>
              </div>

              <strong>
                {formatCurrency(
                  financialMetrics.projectBudget
                )}
              </strong>

              <h3>Project Allocation</h3>

              <p>
                Total budget allocated across
                projects
              </p>
            </article>
          </section>

          {/* ======================================================
              HEALTH + FINANCIAL OVERVIEW
          ====================================================== */}

          <section className="reports-content-grid">
            {/* ----------------------------------------------------
                PROJECT HEALTH
            ----------------------------------------------------- */}

            <article className="report-panel project-health-panel">
              <div className="report-panel-heading">
                <div>
                  <span className="panel-eyebrow">
                    PROJECT HEALTH
                  </span>

                  <h2>
                    Project Status Distribution
                  </h2>
                </div>

                <span className="panel-badge">
                  {projectMetrics.total}{" "}
                  projects
                </span>
              </div>

              <div className="status-report-layout">
                <div className="status-ring-wrapper">
                  <div
                    className="status-ring"
                    style={{
                      "--active":
                        projectMetrics.total >
                        0
                          ? `${
                              (projectMetrics.active /
                                projectMetrics.total) *
                              100
                            }%`
                          : "0%",
                    }}
                    aria-label={`${
                      projectMetrics.active
                    } of ${
                      projectMetrics.total
                    } projects are active`}
                  >
                    <div className="status-ring-center">
                      <strong>
                        {projectMetrics.total}
                      </strong>

                      <span>
                        Projects
                      </span>
                    </div>
                  </div>
                </div>

                <div className="status-list">
                  {statusRows.map(
                    (row) => {
                      const percentage =
                        projectMetrics.total >
                        0
                          ? Math.round(
                              (row.value /
                                projectMetrics.total) *
                                100
                            )
                          : 0;

                      return (
                        <div
                          className="status-row"
                          key={row.key}
                        >
                          <div className="status-row-main">
                            <span
                              className={`status-dot ${row.key.toLowerCase()}`}
                              aria-hidden="true"
                            />

                            <span>
                              {row.label}
                            </span>
                          </div>

                          <div className="status-row-value">
                            <strong>
                              {row.value}
                            </strong>

                            <span>
                              {percentage}%
                            </span>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </article>

            {/* ----------------------------------------------------
                FINANCIAL OVERVIEW
            ----------------------------------------------------- */}

            <article className="report-panel budget-panel">
              <div className="report-panel-heading">
                <div>
                  <span className="panel-eyebrow">
                    FINANCIAL OVERVIEW
                  </span>

                  <h2>
                    Budget Position
                  </h2>
                </div>
              </div>

              <div className="budget-metrics">
                <div className="budget-metric">
                  <span>
                    Total Department Budget
                  </span>

                  <strong>
                    {formatCurrency(
                      financialMetrics.departmentBudget
                    )}
                  </strong>
                </div>

                <div className="budget-metric">
                  <span>
                    Project Allocation
                  </span>

                  <strong>
                    {formatCurrency(
                      financialMetrics.projectBudget
                    )}
                  </strong>
                </div>

                <div className="budget-metric">
                  <span>
                    Used Department Budget
                  </span>

                  <strong>
                    {formatCurrency(
                      financialMetrics.usedBudget
                    )}
                  </strong>
                </div>

                <div className="budget-metric">
                  <span>
                    Remaining Department Budget
                  </span>

                  <strong>
                    {formatCurrency(
                      financialMetrics.remainingBudget
                    )}
                  </strong>
                </div>
              </div>

              <div className="budget-note">
                <span
                  aria-hidden="true"
                >
                  ₹
                </span>

                <div>
                  <strong>
                    Budget visibility
                  </strong>

                  <p>
                    Financial figures are
                    calculated from the
                    existing department and
                    project records.
                  </p>
                </div>
              </div>
            </article>
          </section>

          {/* ======================================================
              PROJECT PORTFOLIO
          ====================================================== */}

          <section className="report-panel">
            <div className="report-panel-heading">
              <div>
                <span className="panel-eyebrow">
                  PORTFOLIO REGISTER
                </span>

                <h2>
                  Project Portfolio
                </h2>
              </div>

              <span className="panel-badge">
                {projects.length} records
              </span>
            </div>

            {projects.length === 0 ? (
              <div className="report-table-empty">
                <span
                  aria-hidden="true"
                >
                  □
                </span>

                <h3>
                  No projects available
                </h3>

                <p>
                  Project information will
                  appear here once projects
                  are created.
                </p>
              </div>
            ) : (
              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>
                        PROJECT
                      </th>

                      <th>
                        STATUS
                      </th>

                      <th>
                        START DATE
                      </th>

                      <th>
                        END DATE
                      </th>

                      <th>
                        ALLOCATED BUDGET
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {projects.map(
                      (project) => {
                        const status =
                          normalizeStatus(
                            project?.status
                          );

                        const projectId =
                          getId(project);

                        return (
                          <tr
                            key={
                              projectId ??
                              getProjectName(
                                project
                              )
                            }
                          >
                            <td>
                              <div className="project-cell">
                                <span
                                  className="project-cell-icon"
                                  aria-hidden="true"
                                >
                                  □
                                </span>

                                <div>
                                  <strong>
                                    {getProjectName(
                                      project
                                    )}
                                  </strong>

                                  <span>
                                    {project?.description ||
                                      "No description available"}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td>
                              <span
                                className={`report-status ${status.toLowerCase()}`}
                              >
                                <span
                                  aria-hidden="true"
                                />

                                {
                                  STATUS_LABELS[
                                    status
                                  ]
                                }
                              </span>
                            </td>

                            <td>
                              {formatDate(
                                project?.startDate
                              )}
                            </td>

                            <td>
                              {formatDate(
                                project?.endDate
                              )}
                            </td>

                            <td className="budget-cell">
                              {formatCurrency(
                                project?.allocatedBudget
                              )}
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* ======================================================
              DEPARTMENT BUDGET OVERVIEW
          ====================================================== */}

          <section className="report-panel department-report-panel">
            <div className="report-panel-heading">
              <div>
                <span className="panel-eyebrow">
                  ORGANIZATIONAL UNITS
                </span>

                <h2>
                  Department Budget Overview
                </h2>
              </div>

              <span className="panel-badge">
                {departments.length}{" "}
                departments
              </span>
            </div>

            {departments.length === 0 ? (
              <div className="report-table-empty">
                <span
                  aria-hidden="true"
                >
                  ▤
                </span>

                <h3>
                  No departments available
                </h3>

                <p>
                  Department information will
                  appear here once departments
                  are created.
                </p>
              </div>
            ) : (
              <div className="department-report-grid">
                {departments.map(
                  (department) => {
                    const totalBudget =
                      getBudget(
                        department?.totalAnnualBudget ??
                          department?.annualBudget ??
                          department?.budget
                      );

                    const remainingBudget =
                      getBudget(
                        department?.remainingBudget ??
                          department?.availableBudget ??
                          department?.remaining
                      );

                    const usedBudget =
                      Math.max(
                        totalBudget -
                          remainingBudget,
                        0
                      );

                    const utilization =
                      totalBudget > 0
                        ? Math.min(
                            (usedBudget /
                              totalBudget) *
                              100,
                            100
                          )
                        : 0;

                    const departmentId =
                      getId(
                        department
                      );

                    return (
                      <article
                        className="department-report-card"
                        key={
                          departmentId ??
                          getDepartmentName(
                            department
                          )
                        }
                      >
                        <div className="department-card-heading">
                          <div
                            className="department-card-icon"
                            aria-hidden="true"
                          >
                            ▤
                          </div>

                          <div>
                            <strong>
                              {getDepartmentName(
                                department
                              )}
                            </strong>

                            <span>
                              {department?.code ||
                                department?.departmentCode ||
                                "ORGANIZATIONAL UNIT"}
                            </span>
                          </div>
                        </div>

                        <div className="department-budget-values">
                          <div>
                            <span>
                              Allocated
                            </span>

                            <strong>
                              {formatCurrency(
                                totalBudget
                              )}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Remaining
                            </span>

                            <strong>
                              {formatCurrency(
                                remainingBudget
                              )}
                            </strong>
                          </div>
                        </div>

                        <div className="budget-progress">
                          <div className="budget-progress-track">
                            <div
                              className="budget-progress-fill"
                              style={{
                                width: `${utilization}%`,
                              }}
                            />
                          </div>

                          <div className="budget-progress-label">
                            <span>
                              Budget utilization
                            </span>

                            <strong>
                              {Math.round(
                                utilization
                              )}
                              %
                            </strong>
                          </div>
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            )}
          </section>

          {/* ======================================================
              FOOTER
          ====================================================== */}

          <footer className="reports-footer">
            <span>
              OrbitView Organization
              Intelligence
            </span>

            <span>
              Generated from live
              application data
            </span>
          </footer>
        </>
      )}
    </main>
  );
};

export default Reports;