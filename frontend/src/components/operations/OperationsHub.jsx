import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";
import usePermissions from "../../hooks/usePermissions";
import "./OperationsHub.css";

const EMPTY_FORM = {
  projectId: "",
  userId: "",
};

const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.content)) return value.content;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.users)) return value.users;
  if (Array.isArray(value?.projects)) return value.projects;
  return [];
};

const getId = (item) =>
  item?.id ??
  item?.userId ??
  item?.projectId ??
  item?.resourceId ??
  null;

const getUserName = (user) =>
  String(
    user?.username ??
      user?.name ??
      user?.fullName ??
      user?.email ??
      `User ${getId(user) ?? ""}`
  ).trim();

const getProjectName = (project) =>
  String(
    project?.title ??
      project?.name ??
      project?.projectName ??
      `Project ${getId(project) ?? ""}`
  ).trim();

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "");

const getErrorMessage = (error, fallback) => {
  const message =
    error?.response?.data?.message ??
    error?.response?.data?.error ??
    error?.response?.data;

  if (typeof message === "string" && message.trim()) {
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

const OperationsHub = () => {
  const navigate = useNavigate();

  const user = useSelector(
    (state) => state.auth?.user || {}
  );

  const {
    canAssignResource,
  } = usePermissions();

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const role = normalizeRole(user?.role);

  const loadOperationsData = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const [projectsResponse, usersResponse] =
          await Promise.all([
            api.get("/projects"),
            api.get("/users"),
          ]);

        setProjects(toArray(projectsResponse?.data));
        setUsers(toArray(usersResponse?.data));
      } catch (requestError) {
        setError(
          getErrorMessage(
            requestError,
            "Unable to load operations data. Please try again."
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadOperationsData();
  }, [loadOperationsData]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return users;
    }

    return users.filter((item) =>
      [
        getUserName(item),
        item?.email,
        item?.role,
        item?.department?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [search, users]);

  const selectedProject = useMemo(
    () =>
      projects.find(
        (project) =>
          String(getId(project)) ===
          String(form.projectId)
      ),
    [form.projectId, projects]
  );

  const selectedUser = useMemo(
    () =>
      users.find(
        (item) =>
          String(getId(item)) ===
          String(form.userId)
      ),
    [form.userId, users]
  );

  const handleFieldChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleAssign = async (event) => {
    event.preventDefault();

    if (!canAssignResource || assigning) {
      return;
    }

    if (!form.projectId || !form.userId) {
      setError(
        "Select both a project and a resource before assigning."
      );
      return;
    }

    const projectId = Number(form.projectId);
    const userId = Number(form.userId);

    if (
      !Number.isFinite(projectId) ||
      projectId <= 0 ||
      !Number.isFinite(userId) ||
      userId <= 0
    ) {
      setError(
        "The selected project or resource is invalid."
      );
      return;
    }

    setAssigning(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/resources/assign", {
        projectId,
        userId,
      });

      setSuccess(
        `${getUserName(selectedUser)} was assigned to ${getProjectName(selectedProject)} successfully.`
      );

      setForm(EMPTY_FORM);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to assign resource. Please verify the selected records and try again."
        )
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleRefresh = async () => {
    await loadOperationsData(true);
  };

  return (
    <main className="ov-operations-page">
      <section className="ov-operations-hero">
        <div className="ov-operations-hero-grid" />

        <div className="ov-operations-hero-content">
          <div>
            <span className="ov-operations-eyebrow">
              OPERATIONS CONTROL CENTER
            </span>

            <h1>Operations</h1>

            <p>
              Coordinate people, projects and resource
              assignments from one operational workspace.
            </p>
          </div>

          <div className="ov-operations-hero-actions">
            <span className="ov-operations-status">
              <i />
              SYSTEM ONLINE
            </span>

            <button
              type="button"
              className="ov-operations-refresh"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div
          className="ov-operations-alert error"
          role="alert"
        >
          <span className="alert-symbol">!</span>

          <div>
            <strong>Operations request failed</strong>
            <p>{error}</p>
          </div>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div
          className="ov-operations-alert success"
          role="status"
        >
          <span className="alert-symbol">✓</span>

          <div>
            <strong>Operation completed</strong>
            <p>{success}</p>
          </div>

          <button
            type="button"
            aria-label="Dismiss success"
            onClick={() => setSuccess("")}
          >
            ×
          </button>
        </div>
      )}

      <section className="ov-operations-metrics">
        <article className="ov-operation-metric blue">
          <div className="metric-icon">▣</div>
          <div>
            <span>ACTIVE PROJECT SPACE</span>
            <strong>{loading ? "—" : projects.length}</strong>
            <small>Projects available for operations</small>
          </div>
        </article>

        <article className="ov-operation-metric green">
          <div className="metric-icon">♙</div>
          <div>
            <span>AVAILABLE RESOURCES</span>
            <strong>{loading ? "—" : users.length}</strong>
            <small>Authenticated user resources</small>
          </div>
        </article>

        <article className="ov-operation-metric purple">
          <div className="metric-icon">◈</div>
          <div>
            <span>ACCESS LEVEL</span>
            <strong>
              {role
                ? role.replace(/_/g, " ")
                : "Authenticated"}
            </strong>
            <small>Current operational role</small>
          </div>
        </article>
      </section>

      <section className="ov-operations-layout">
        <article className="ov-operations-card ov-assignment-card">
          <div className="ov-card-heading">
            <div className="ov-card-heading-icon">♙</div>

            <div>
              <span>RESOURCE MANAGEMENT</span>
              <h2>Assign Resource</h2>
              <p>
                Connect an organizational resource to a
                project.
              </p>
            </div>
          </div>

          <div className="ov-card-divider" />

          {canAssignResource ? (
            <form
              className="ov-assignment-form"
              onSubmit={handleAssign}
            >
              <div className="ov-operation-field">
                <label htmlFor="operation-project">
                  Project
                  <span>*</span>
                </label>

                <div className="ov-operation-input">
                  <span aria-hidden="true">▣</span>

                  <select
                    id="operation-project"
                    name="projectId"
                    value={form.projectId}
                    onChange={(event) =>
                      handleFieldChange(
                        "projectId",
                        event.target.value
                      )
                    }
                    disabled={loading || assigning}
                  >
                    <option value="">
                      Select a project
                    </option>

                    {projects.map((project) => (
                      <option
                        key={getId(project)}
                        value={getId(project)}
                      >
                        {getProjectName(project)}
                      </option>
                    ))}
                  </select>
                </div>

                <small>
                  Choose the project receiving the resource.
                </small>
              </div>

              <div className="ov-operation-field">
                <label htmlFor="operation-resource">
                  Resource
                  <span>*</span>
                </label>

                <div className="ov-operation-input">
                  <span aria-hidden="true">♙</span>

                  <select
                    id="operation-resource"
                    name="userId"
                    value={form.userId}
                    onChange={(event) =>
                      handleFieldChange(
                        "userId",
                        event.target.value
                      )
                    }
                    disabled={loading || assigning}
                  >
                    <option value="">
                      Select a resource
                    </option>

                    {filteredUsers.map((item) => (
                      <option
                        key={getId(item)}
                        value={getId(item)}
                      >
                        {getUserName(item)}
                        {item?.role
                          ? ` — ${String(item.role).replace(
                              /_/g,
                              " "
                            )}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <small>
                  Select an available organizational user.
                </small>
              </div>

              <div className="ov-assignment-preview">
                <div className="preview-node">
                  <span>PROJECT</span>
                  <strong>
                    {selectedProject
                      ? getProjectName(selectedProject)
                      : "Select project"}
                  </strong>
                </div>

                <div
                  className="preview-arrow"
                  aria-hidden="true"
                >
                  →
                </div>

                <div className="preview-node resource">
                  <span>RESOURCE</span>
                  <strong>
                    {selectedUser
                      ? getUserName(selectedUser)
                      : "Select resource"}
                  </strong>
                </div>
              </div>

              <button
                type="submit"
                className="ov-assign-button"
                disabled={
                  loading ||
                  assigning ||
                  !projects.length ||
                  !users.length
                }
              >
                {assigning ? (
                  <>
                    <i className="button-spinner" />
                    Assigning Resource...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">+</span>
                    Assign Resource
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="ov-readonly-operation">
              <div className="readonly-icon">◉</div>

              <h3>Resource assignment access</h3>

              <p>
                Your current role can view operational
                information, but resource assignment is
                restricted by the OrbitView permission model.
              </p>

              <span className="readonly-role">
                {role.replace(/_/g, " ")}
              </span>
            </div>
          )}
        </article>

        <article className="ov-operations-card ov-directory-card">
          <div className="ov-card-heading compact">
            <div className="ov-card-heading-icon green">
              ◈
            </div>

            <div>
              <span>RESOURCE DIRECTORY</span>
              <h2>People & Resources</h2>
              <p>
                Search authenticated organizational users.
              </p>
            </div>
          </div>

          <div className="ov-operation-search">
            <span aria-hidden="true">⌕</span>

            <input
              id="operation-resource-search"
              name="resourceSearch"
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search resources..."
              autoComplete="off"
            />
          </div>

          <div className="ov-resource-list">
            {loading ? (
              <div className="ov-operation-loading">
                <i />
                <strong>Loading resources...</strong>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="ov-operation-empty">
                <span>◌</span>
                <strong>No resources found</strong>
                <small>
                  Try another search term.
                </small>
              </div>
            ) : (
              filteredUsers.slice(0, 8).map((item) => (
                <button
                  type="button"
                  className={`ov-resource-row ${
                    String(form.userId) ===
                    String(getId(item))
                      ? "selected"
                      : ""
                  }`}
                  key={getId(item)}
                  onClick={() =>
                    handleFieldChange(
                      "userId",
                      String(getId(item))
                    )
                  }
                  disabled={!canAssignResource || assigning}
                >
                  <span className="resource-avatar">
                    {getUserName(item)
                      .charAt(0)
                      .toUpperCase()}
                  </span>

                  <span className="resource-details">
                    <strong>{getUserName(item)}</strong>
                    <small>
                      {item?.email ||
                        item?.department?.name ||
                        "Organizational resource"}
                    </small>
                  </span>

                  <span className="resource-role">
                    {String(
                      item?.role || "RESOURCE"
                    )
                      .replace(/^ROLE_/i, "")
                      .replace(/_/g, " ")}
                  </span>
                </button>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="ov-operations-workflow">
        <div className="workflow-heading">
          <span>OPERATIONS WORKFLOW</span>
          <h2>Coordinate work without leaving the workspace</h2>
        </div>

        <div className="workflow-steps">
          <button
            type="button"
            onClick={() => navigate("/projects")}
          >
            <span>01</span>
            <div>
              <strong>Projects</strong>
              <small>
                Review initiatives and delivery status
              </small>
            </div>
            <b>→</b>
          </button>

          <button
            type="button"
            onClick={() => navigate("/departments")}
          >
            <span>02</span>
            <div>
              <strong>Departments</strong>
              <small>
                Review organizational capacity and budgets
              </small>
            </div>
            <b>→</b>
          </button>

          <button
            type="button"
            onClick={() => navigate("/reports")}
          >
            <span>03</span>
            <div>
              <strong>Reports</strong>
              <small>
                Review organizational performance insights
              </small>
            </div>
            <b>→</b>
          </button>
        </div>
      </section>

      <footer className="ov-operations-footer">
        <span>
          <i />
          OrbitView Operational Control Center
        </span>

        <span>
          Resource assignments use the secured operations
          API.
        </span>
      </footer>
    </main>
  );
};

export default OperationsHub;
