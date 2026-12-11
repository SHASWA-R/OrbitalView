import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDepartments,
  deleteDepartment,
} from "../../store/slices/departmentSlice";
import Pagination from "../common/Pagination";
import usePermissions from "../../hooks/usePermissions";
import DepartmentForm from "./DepartmentForm";
import api, { getErrorMessage } from "../../services/api";
import "./DepartmentList.css";

const PAGE_SIZE = 5;

const normalizeText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const getDepartmentErrorMessage = (
  error,
  fallback = "Please try again."
) => {
  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  const message = error?.response?.data?.message;

  if (typeof message === "string" && message.trim()) {
    return message.trim();
  }

  const errorText = error?.response?.data?.error;

  if (typeof errorText === "string" && errorText.trim()) {
    return errorText.trim();
  }

  if (
    typeof error?.message === "string" &&
    error.message.trim()
  ) {
    return error.message.trim();
  }

  return fallback;
};

const formatCurrency = (value) => {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "₹0";
  }

  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};

const getDepartmentBudget = (department) =>
  Number(
    department?.totalAnnualBudget ??
      department?.annualBudget ??
      department?.budget ??
      0
  ) || 0;

const getRemainingBudget = (department) =>
  Number(department?.remainingBudget ?? 0) || 0;

const getUtilization = (department) => {
  const total = getDepartmentBudget(department);
  const remaining = Math.max(getRemainingBudget(department), 0);

  if (total <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, ((total - remaining) / total) * 100)
  );
};

const getUtilizationClass = (percentage) => {
  if (percentage >= 90) return "critical";
  if (percentage >= 70) return "warning";
  return "healthy";
};

/* ================================================================
   BUDGET MODAL
================================================================ */

const BudgetModal = ({ department, onClose, onUpdated }) => {
  const [budget, setBudget] = useState(
    department?.totalAnnualBudget ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const numericBudget = Number(budget);

    if (
      budget === "" ||
      !Number.isFinite(numericBudget) ||
      numericBudget <= 0
    ) {
      setError("Please enter a valid annual budget greater than zero.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post(`/departments/${department.id}/budget`, {
        totalAnnualBudget: numericBudget,
      });

      if (onUpdated) {
        await onUpdated();
      }

      onClose();
    } catch (requestError) {
      console.error(
        "Unable to update department budget:",
        requestError
      );

      setError(
        getErrorMessage(
          requestError,
          "Failed to update department budget."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="department-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div className="department-modal">
        <button
          type="button"
          className="department-modal-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Close budget modal"
        >
          ×
        </button>

        <div className="department-modal-icon budget">
          ₹
        </div>

        <div className="department-modal-heading">
          <span className="department-eyebrow">
            FINANCIAL CONTROL
          </span>

          <h2 id="budget-modal-title">
            Update Department Budget
          </h2>

          <p>
            Adjust the annual budget allocated to{" "}
            <strong>{department?.name || "this department"}</strong>.
          </p>
        </div>

        {error && (
          <div className="department-inline-error" role="alert">
            <span>!</span>
            <div>
              <strong>Unable to update budget</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="department-form">
          <div className="department-form-field">
            <label htmlFor="department-budget">
              New Annual Budget <span>*</span>
            </label>

            <div className="department-input-wrap">
              <span>₹</span>
              <input
                id="department-budget"
                name="totalAnnualBudget"
                type="number"
                min="1"
                step="1"
                value={budget}
                onChange={(event) => {
                  setBudget(event.target.value);
                  setError("");
                }}
                placeholder="e.g. 1000000"
                required
                disabled={loading}
              />
            </div>

            <small>
              Remaining budget will be recalculated by the backend.
            </small>
          </div>

          <div className="department-modal-actions">
            <button
              type="button"
              className="department-button secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="department-button primary"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Budget"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ================================================================
   DEPARTMENT LIST
================================================================ */

const DepartmentList = () => {
  const dispatch = useDispatch();

  const {
    canCreateDepartment,
    canEditDepartment,
    canDeleteDepartment,
    canManageDepartmentBudget,
  } = usePermissions();

  const departmentState = useSelector(
    (state) => state.departments || {}
  );

  const {
    items = [],
    pagination = {
      totalPages: 1,
      totalElements: 0,
      currentPage: 0,
    },
    loading = false,
    error = null,
  } = departmentState;

  const [showForm, setShowForm] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [budgetDept, setBudgetDept] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const hasActions =
    canManageDepartmentBudget ||
    canEditDepartment ||
    canDeleteDepartment;

  const loadDepartments = async (
    page = pagination?.currentPage ?? 0,
    silent = false
  ) => {
    try {
      if (silent) {
        setRefreshing(true);
      }

      await dispatch(
        fetchDepartments({
          page,
          size: PAGE_SIZE,
        })
      );
    } finally {
      if (silent) {
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    dispatch(
      fetchDepartments({
        page: 0,
        size: PAGE_SIZE,
      })
    );
  }, [dispatch]);

  const filteredDepartments = useMemo(() => {
    const query = normalizeText(searchTerm);

    if (!query) {
      return items;
    }

    return items.filter((department) => {
      const searchableText = [
        department?.name,
        department?.code,
        department?.totalAnnualBudget,
        department?.remainingBudget,
      ]
        .filter(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== ""
        )
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [items, searchTerm]);

  const summary = useMemo(() => {
    const totalBudget = items.reduce(
      (sum, department) =>
        sum + getDepartmentBudget(department),
      0
    );

    const remainingBudget = items.reduce(
      (sum, department) =>
        sum + getRemainingBudget(department),
      0
    );

    const usedBudget = Math.max(
      totalBudget - remainingBudget,
      0
    );

    const utilization =
      totalBudget > 0
        ? Math.min(
            100,
            Math.max(
              0,
              Math.round((usedBudget / totalBudget) * 100)
            )
          )
        : 0;

    return {
      count:
        Number(pagination?.totalElements) ||
        items.length,
      totalBudget,
      remainingBudget,
      utilization,
    };
  }, [items, pagination]);

  const handleDelete = async (department) => {
    if (!department?.id) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${department.name}"? This will remove all associated projects and resources.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await dispatch(deleteDepartment(department.id));
      await loadDepartments(
        Math.min(
          pagination?.currentPage ?? 0,
          Math.max((pagination?.totalPages ?? 1) - 1, 0)
        )
      );
    } catch (deleteError) {
      console.error(
        "Unable to delete department:",
        deleteError
      );
    }
  };

  const openCreateForm = () => {
    setEditDept(null);
    setShowForm(true);
  };

  const openEditForm = (department) => {
    setEditDept(department);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditDept(null);
  };

  const handlePageChange = (page) => {
    loadDepartments(page);
  };

  const handleRefresh = () => {
    loadDepartments(
      pagination?.currentPage ?? 0,
      true
    );
  };

  return (
    <section
      className="department-workspace"
      aria-label="Department management workspace"
    >
      <div className="department-page-header">
        <div className="department-header-copy">
          <div className="department-breadcrumb">
            <span>WORKSPACE</span>
            <b>/</b>
            <span>DEPARTMENTS</span>
          </div>

          <div className="department-title-row">
            <div className="department-title-icon">
              ▦
            </div>

            <div>
              <h1 className="list-title">Departments</h1>
              <p className="list-subtitle">
                Manage organizational units, budgets and utilization.
              </p>
            </div>
          </div>
        </div>

        <div className="department-header-actions">
          <span className="department-live-status">
            <i />
            SYSTEM ONLINE
          </span>

          <button
            type="button"
            className="department-refresh"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            aria-label="Refresh departments"
          >
            <span className={refreshing ? "spin" : ""}>↻</span>
            {refreshing ? "Refreshing" : "Refresh"}
          </button>

          {canCreateDepartment && (
            <button
              type="button"
              className="btn-primary department-add-button"
              onClick={openCreateForm}
            >
              <span>+</span>
              Add Department
            </button>
          )}
        </div>
      </div>

      <div className="department-summary-grid">
        <article className="department-summary-card">
          <div className="summary-icon blue">▦</div>
          <div>
            <span>DEPARTMENTS</span>
            <strong>{summary.count}</strong>
            <small>Registered organizational units</small>
          </div>
        </article>

        <article className="department-summary-card">
          <div className="summary-icon purple">₹</div>
          <div>
            <span>ANNUAL BUDGET</span>
            <strong
              className="department-summary-budget"
              data-display-budget={formatCurrency(summary.totalBudget)}
              aria-label={`Annual budget ${formatCurrency(summary.totalBudget)}`}
            />
            <small>Budget across current page</small>
          </div>
        </article>

        <article className="department-summary-card">
          <div className="summary-icon green">✓</div>
          <div>
            <span>REMAINING</span>
            <strong>{formatCurrency(summary.remainingBudget)}</strong>
            <small>Available departmental funds</small>
          </div>
        </article>

        <article className="department-summary-card">
          <div className="summary-icon orange">◔</div>
          <div>
            <span>UTILIZATION</span>
            <strong>{summary.utilization}%</strong>
            <small>Current budget utilization</small>
          </div>
        </article>
      </div>

      {error && !loading && (
        <div className="department-alert error" role="alert">
          <span className="alert-icon">!</span>
          <div>
            <strong>Unable to load departments</strong>
            <p>
              {getDepartmentErrorMessage(
                error,
                "Please try again."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              loadDepartments(
                pagination?.currentPage ?? 0
              )
            }
          >
            Retry
          </button>
        </div>
      )}

      <div className="department-content-card">
        <div className="department-toolbar">
          <div>
            <span className="department-section-label">
              ORGANIZATIONAL DIRECTORY
            </span>
            <h2>Department Directory</h2>
            <p>
              Review department budgets, utilization and management controls.
            </p>
          </div>

          <label
            className="department-search"
            htmlFor="department-search"
          >
            <span>⌕</span>
            <input
              id="department-search"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search departments..."
              aria-label="Search departments"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear department search"
              >
                ×
              </button>
            )}
          </label>
        </div>

        {loading ? (
          <div
            className="department-loading"
            role="status"
            aria-live="polite"
          >
            <span className="department-spinner" />
            <div>
              <strong>Loading departments</strong>
              <small>Synchronizing organizational data...</small>
            </div>
          </div>
        ) : (
          <div className="table-wrap department-table-wrap">
            <table className="data-table department-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Code</th>
                  <th>Annual Budget</th>
                  <th>Remaining Budget</th>
                  <th>Utilization</th>
                  {hasActions && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.map(
                  (department, index) => {
                    const totalBudget =
                      getDepartmentBudget(department);
                    const remainingBudget =
                      getRemainingBudget(department);
                    const percentage =
                      getUtilization(department);
                    const utilizationClass =
                      getUtilizationClass(percentage);

                    return (
                      <tr key={department?.id ?? index}>
                        <td className="department-name-cell">
                          <div className="department-identity">
                            <span className="department-avatar">
                              {String(
                                department?.name ||
                                  "D"
                              )
                                .trim()
                                .charAt(0)
                                .toUpperCase()}
                            </span>

                            <div>
                              <strong>
                                {department?.name ||
                                  "Unnamed Department"}
                              </strong>
                              <small>
                                Organizational unit
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="code-badge">
                            {department?.code || "—"}
                          </span>
                        </td>

                        <td className="td-budget">
                          <strong>
                            {formatCurrency(totalBudget)}
                          </strong>
                        </td>

                        <td className="td-budget">
                          <strong>
                            {formatCurrency(
                              remainingBudget
                            )}
                          </strong>
                        </td>

                        <td>
                          <div className="department-utilization">
                            <div className="department-util-head">
                              <span>
                                {percentage.toFixed(0)}%
                              </span>
                              <small>
                                {utilizationClass ===
                                "critical"
                                  ? "High"
                                  : utilizationClass ===
                                    "warning"
                                  ? "Moderate"
                                  : "Healthy"}
                              </small>
                            </div>

                            <div
                              className={`util-bar ${utilizationClass}`}
                              aria-label={`${percentage.toFixed(
                                0
                              )}% budget utilized`}
                            >
                              <span
                                className="util-fill"
                                style={{
                                  width: `${percentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {hasActions && (
                          <td className="td-actions">
                            <div className="department-actions">
                              {canManageDepartmentBudget && (
                                <button
                                  type="button"
                                  className="action-budget"
                                  onClick={() =>
                                    setBudgetDept(
                                      department
                                    )
                                  }
                                >
                                  Budget
                                </button>
                              )}

                              {canEditDepartment && (
                                <button
                                  type="button"
                                  className="action-edit"
                                  onClick={() =>
                                    openEditForm(
                                      department
                                    )
                                  }
                                >
                                  Edit
                                </button>
                              )}

                              {canDeleteDepartment && (
                                <button
                                  type="button"
                                  className="action-delete"
                                  onClick={() =>
                                    handleDelete(
                                      department
                                    )
                                  }
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  }
                )}

                {filteredDepartments.length === 0 && (
                  <tr>
                    <td
                      colSpan={hasActions ? 6 : 5}
                      className="empty-cell"
                    >
                      <div className="department-empty">
                        <span>▦</span>
                        <strong>
                          {searchTerm
                            ? "No matching departments"
                            : "No departments found"}
                        </strong>
                        <small>
                          {searchTerm
                            ? "Try a different department name or code."
                            : "Create a department to start managing organizational budgets."}
                        </small>

                        {searchTerm ? (
                          <button
                            type="button"
                            onClick={() =>
                              setSearchTerm("")
                            }
                          >
                            Clear Search
                          </button>
                        ) : (
                          canCreateDepartment && (
                            <button
                              type="button"
                              onClick={openCreateForm}
                            >
                              + Add Department
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!error && (
          <div className="department-pagination">
            <Pagination
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>

      <footer className="department-footer">
        <span>
          OrbitView Enterprise · Department Intelligence
        </span>
        <span>
          <i />
          Live organizational data
        </span>
      </footer>

      {showForm && (
        <DepartmentForm
          department={editDept}
          onClose={closeForm}
        />
      )}

      {budgetDept && (
        <BudgetModal
          department={budgetDept}
          onClose={() => setBudgetDept(null)}
          onUpdated={() =>
            loadDepartments(
              pagination?.currentPage ?? 0
            )
          }
        />
      )}
    </section>
  );
};

export default DepartmentList;
