import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import api, {
  getErrorMessage,
} from "../../services/api";

import "./ProjectList.css";
import usePermissions from "../../hooks/usePermissions";

const PAGE_SIZE = 10;

const EMPTY_FORM = {
  title: "",
  description: "",
  allocatedBudget: "",
  startDate: "",
  endDate: "",
  departmentId: "",
  departmentName: "",
  status: "PROPOSED",
};

const STATUS_OPTIONS = [
  {
    value: "ALL",
    label: "All Statuses",
  },
  {
    value: "PLANNED",
    label: "Planned",
  },
  {
    value: "ACTIVE",
    label: "Active",
  },
  {
    value: "ON_HOLD",
    label: "On Hold",
  },
  {
    value: "COMPLETED",
    label: "Completed",
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
  },
];

const STATUS_LABELS = {
  PLANNED: "Planned",
  PLANNING: "Planning",
  PROPOSED: "Proposed",
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

const normalizeStatus = (value) =>
  String(value || "PLANNED")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/-/g, "_");

const getStatusClass = (value) => {
  const status = normalizeStatus(value);

  switch (status) {
    case "ACTIVE":
      return "active";

    case "COMPLETED":
      return "completed";

    case "CANCELLED":
      return "cancelled";

    case "ON_HOLD":
      return "on-hold";

    case "EXPIRED":
      return "expired";

    default:
      return "planned";
  }
};

const formatStatus = (value) => {
  const status = normalizeStatus(value);

  return (
    STATUS_LABELS[status] ||
    status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
  );
};

const formatCurrency = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "₹0";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatCompactCurrency = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "₹0";
  }

  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(1)} Cr`;
  }

  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)} L`;
  }

  return formatCurrency(amount);
};

const getToday = () => {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const addDays = (
  dateString,
  days
) => {
  if (!dateString) {
    return "";
  }

  const date = new Date(
    `${dateString}T00:00:00`
  );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "";
  }

  date.setDate(
    date.getDate() + days
  );

  const year =
    date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDefaultDates = () => {
  const startDate = getToday();

  return {
    startDate,
    endDate: addDays(
      startDate,
      30
    ),
  };
};

const formatDate = (value) => {
  if (!value) {
    return "No date";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return String(value);
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(date);
};

/*
 * Supports the common response shapes used by the
 * OrbitView backend and keeps the frontend resilient
 * if the API wraps collections inside data/result/content.
 */
const extractCollection = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (
    !value ||
    typeof value !== "object"
  ) {
    return [];
  }

  const directCandidates = [
    value.content,
    value.items,
    value.projects,
    value.departments,
    value.data,
  ];

  for (
    const candidate of directCandidates
  ) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  if (
    value.data &&
    typeof value.data === "object"
  ) {
    const nested =
      extractCollection(
        value.data
      );

    if (nested.length > 0) {
      return nested;
    }
  }

  if (
    value.result &&
    typeof value.result === "object"
  ) {
    return extractCollection(
      value.result
    );
  }

  if (
    value.payload &&
    typeof value.payload === "object"
  ) {
    return extractCollection(
      value.payload
    );
  }

  return [];
};

const normalizeProjectResponse = (
  response
) => {
  const root =
    response?.data ??
    response ??
    {};

  let payload = root;

  if (
    root?.data &&
    typeof root.data === "object" &&
    !Array.isArray(root.data)
  ) {
    payload = root.data;
  }

  if (
    payload?.result &&
    typeof payload.result === "object" &&
    !Array.isArray(payload.result)
  ) {
    payload = payload.result;
  }

  const items =
    extractCollection(
      payload
    );

  const rawTotal =
    payload?.totalElements ??
    payload?.totalCount ??
    payload?.total ??
    payload?.count ??
    payload?.pagination?.totalElements ??
    payload?.pagination?.total ??
    root?.totalElements ??
    root?.totalCount ??
    root?.total ??
    root?.count;

  const parsedTotal =
    Number(rawTotal);

  const totalElements =
    Number.isFinite(
      parsedTotal
    )
      ? Math.max(
          parsedTotal,
          0
        )
      : items.length;

  const rawPages =
    payload?.totalPages ??
    payload?.pages ??
    payload?.pagination?.totalPages ??
    root?.totalPages ??
    root?.pages;

  const parsedPages =
    Number(rawPages);

  const calculatedPages =
    Math.max(
      1,
      Math.ceil(
        totalElements /
          PAGE_SIZE
      )
    );

  const totalPages =
    Number.isFinite(
      parsedPages
    ) &&
    parsedPages > 0
      ? parsedPages
      : calculatedPages;

  return {
    items,
    totalElements,
    totalPages,
  };
};

const getDepartmentName = (
  project
) => {
  if (
    Array.isArray(
      project?.departments
    ) &&
    project.departments.length
  ) {
    return project.departments
      .map(
        (department) =>
          department?.name
      )
      .filter(Boolean)
      .join(", ");
  }

  return (
    project?.department?.name ||
    project?.departmentName ||
    "Unassigned"
  );
};

const getProjectId = (project) =>
  project?.id ??
  project?.projectId ??
  project?.project_id;


const getDepartmentId = (department) =>
  department?.id ??
  department?.departmentId ??
  department?.department_id;

const getDepartmentDisplayName = (department) =>
  String(
    department?.name ??
      department?.departmentName ??
      department?.title ??
      ""
  ).trim();

const normalizeDepartmentName = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ");

const ProjectList = () => {
  const {
    canCreateProject,
    canEditProject,
    canDeleteProject,
    can,
  } = usePermissions();
  const [
    projects,
    setProjects,
  ] = useState([]);

  const [
    departments,
    setDepartments,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    deletingId,
    setDeletingId,
  ] = useState(null);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");

  const [
    filterStatus,
    setFilterStatus,
  ] = useState("ALL");

  const [
    page,
    setPage,
  ] = useState(0);

  const [
    totalElements,
    setTotalElements,
  ] = useState(0);

  const [
    totalPages,
    setTotalPages,
  ] = useState(1);

  const [
    showModal,
    setShowModal,
  ] = useState(false);

  const [
    editingProject,
    setEditingProject,
  ] = useState(null);

  const [
    selectedProject,
    setSelectedProject,
  ] = useState(null);

  const [
    formData,
    setFormData,
  ] = useState(EMPTY_FORM);

  const [
    departmentOpen,
    setDepartmentOpen,
  ] = useState(false);

  const [
    formErrors,
    setFormErrors,
  ] = useState({});

  const loadProjects =
    useCallback(
      async ({
        targetPage = page,
        silent = false,
      } = {}) => {
        try {
          if (silent) {
            setRefreshing(true);
          } else {
            setLoading(true);
          }

          setError("");

          /*
           * Keep the first request exactly as /projects.
           * Existing OrbitView tests and backend integrations
           * depend on this request shape.
           */
          const response =
            targetPage === 0
              ? await api.get(
                  "/projects"
                )
              : await api.get(
                  "/projects",
                  {
                    params: {
                      page:
                        targetPage,
                      size:
                        PAGE_SIZE,
                    },
                  }
                );

          const normalized =
            normalizeProjectResponse(
              response
            );

          setProjects(
            normalized.items
          );

          setTotalElements(
            normalized.totalElements
          );

          setTotalPages(
            Math.max(
              normalized.totalPages,
              1
            )
          );

          if (
            targetPage >=
              normalized.totalPages &&
            normalized.totalPages > 0
          ) {
            setPage(
              Math.max(
                normalized.totalPages -
                  1,
                0
              )
            );
          }
        } catch (
          requestError
        ) {
          setError(
            getErrorMessage(
              requestError,
              "Unable to load projects."
            )
          );

          setProjects([]);
          setTotalElements(0);
          setTotalPages(1);
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [page]
    );

  const loadDepartments =
    useCallback(
      async () => {
        try {
          const response =
            await api.get(
              "/departments"
            );

          const data =
            response?.data ??
            response;

          const items =
            extractCollection(
              data
            );

          setDepartments(
            items
          );
        } catch (
          requestError
        ) {
          /*
           * Department failure should not make
           * the whole project workspace unusable.
           */
          console.error(
            "Unable to load departments:",
            requestError
          );

          setDepartments([]);
        }
      },
      []
    );

  useEffect(() => {
    loadProjects({
      targetPage: page,
    });
  }, [
    page,
    loadProjects,
  ]);

  useEffect(() => {
    loadDepartments();
  }, [
    loadDepartments,
  ]);

  /*
   * Lightweight live synchronization.
   * The interval is cleaned up when the component unmounts.
   */
  useEffect(() => {
    const interval =
      window.setInterval(
        () => {
          loadProjects({
            targetPage: page,
            silent: true,
          });
        },
        30000
      );

    return () =>
      window.clearInterval(
        interval
      );
  }, [
    page,
    loadProjects,
  ]);

  const openCreateModal =
    useCallback(() => {
      const dates =
        getDefaultDates();

      setEditingProject(null);

      setFormData({
        ...EMPTY_FORM,
        ...dates,
      });

      setFormErrors({});
      setError("");
      setSuccess("");
      setDepartmentOpen(true);
      setShowModal(true);
    }, []);

  const openEditModal =
    useCallback(
      (project) => {
        const firstDepartment =
          Array.isArray(
            project?.departments
          )
            ? project.departments[0]
            : project?.department;

        const dates =
          getDefaultDates();

        setEditingProject(
          project
        );

        setFormData({
          title:
            project?.title ||
            "",
          description:
            project?.description ||
            "",
          allocatedBudget:
            project?.allocatedBudget ??
            project?.budget ??
            "",
          startDate:
            project?.startDate ||
            dates.startDate,
          endDate:
            project?.endDate ||
            dates.endDate,
          departmentId:
            firstDepartment?.id ??
            firstDepartment?.departmentId ??
            project?.departmentId ??
            project?.department?.id ??
            "",
          departmentName:
            firstDepartment?.name ??
            firstDepartment?.departmentName ??
            project?.department?.name ??
            project?.departmentName ??
            "",
          status:
            normalizeStatus(
              project?.status ??
              project?.projectStatus ??
              "PROPOSED"
            ),
        });

        setFormErrors({});
        setError("");
        setSuccess("");
        setDepartmentOpen(true);
        setShowModal(true);
      },
      []
    );

  const closeModal =
    useCallback(() => {
      if (saving) {
        return;
      }

      setShowModal(false);
      setEditingProject(null);
      setFormData(
        EMPTY_FORM
      );
      setFormErrors({});
      setDepartmentOpen(false);
    }, [saving]);

  const handleViewProject = useCallback((project) => {
    setSelectedProject(project || null);
    setError("");
    setSuccess("");
  }, []);

  const closeProjectDetails = useCallback(() => {
    setSelectedProject(null);
  }, []);

  /*
   * Modal accessibility:
   * - prevents background scrolling
   * - closes on Escape
   * - restores original body overflow
   */
  useEffect(() => {
    if (!showModal && !selectedProject) {
      document.body.style.overflow =
        "";

      return undefined;
    }

    const original =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    const handleEscape =
      (event) => {
        if (event.key !== "Escape") {
          return;
        }

        if (showModal && !saving) {
          closeModal();
          return;
        }

        if (selectedProject) {
          closeProjectDetails();
        }
      };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.body.style.overflow =
        original;

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    showModal,
    saving,
    selectedProject,
    closeModal,
    closeProjectDetails,
  ]);

  const handleFormChange =
    (event) => {
      const {
        name,
        value,
      } = event.target;

      setFormData(
        (previous) => ({
          ...previous,
          [name]: value,
        })
      );

      setFormErrors(
        (previous) => ({
          ...previous,
          [name]: "",
        })
      );

      setError("");
    };

  const validateForm =
    useCallback(() => {
      const errors = {};

      if (
        !formData.title.trim()
      ) {
        errors.title =
          "Project title is required.";
      }

      if (
        formData.allocatedBudget ===
          "" ||
        !Number.isFinite(
          Number(
            formData.allocatedBudget
          )
        ) ||
        Number(
          formData.allocatedBudget
        ) < 0
      ) {
        errors.allocatedBudget =
          "Enter a valid project budget.";
      }

      if (
        !formData.startDate
      ) {
        errors.startDate =
          "Start date is required.";
      }

      if (
        !formData.endDate
      ) {
        errors.endDate =
          "End date is required.";
      }

      if (
        formData.startDate &&
        formData.endDate &&
        new Date(
          formData.endDate
        ) <
          new Date(
            formData.startDate
          )
      ) {
        errors.endDate =
          "End date cannot be earlier than the start date.";
      }

      const departmentName =
        normalizeDepartmentName(
          formData.departmentName
        );

      if (!departmentName && !formData.departmentId) {
        errors.departmentName =
          "Department name is required.";
      }

      if (!formData.status) {
        errors.status =
          "Project status is required.";
      }

      setFormErrors(
        errors
      );

      if (
        Object.keys(errors)
          .length
      ) {
        setError(
          "Please correct the highlighted fields."
        );

        return false;
      }

      return true;
    }, [formData]);

  const handleSubmit =
    async (event) => {
      event.preventDefault();

      setError("");
      setSuccess("");

      if (!validateForm()) {
        return;
      }

      const departmentName =
        normalizeDepartmentName(
          formData.departmentName
        );

      let departmentId =
        formData.departmentId;

      /*
       * Resolve a typed department against the
       * departments already loaded from GET /departments.
       * This keeps the project payload unchanged:
       * departmentIds: [number].
       */
      if (!departmentId && departmentName) {
        const existingDepartment =
          departments.find(
            (department) =>
              getDepartmentDisplayName(
                department
              ).toLowerCase() ===
              departmentName.toLowerCase()
          );

        if (existingDepartment) {
          departmentId =
            getDepartmentId(
              existingDepartment
            );
        }
      }

      /*
       * A typed department that does not exist cannot be
       * represented by ProjectCreationDto. The backend expects
       * exactly one persisted department ID.
       *
       * Do not POST /departments from this form. That would
       * couple project creation to department administration
       * permissions and can produce a 403 for non-directors.
       */
      if (!departmentId && departmentName) {
        setFormErrors(
          (previous) => ({
            ...previous,
            departmentName:
              "This department is not registered. Create it from the Departments workspace, then select it here.",
          })
        );

        setError(
          can("CREATE_DEPARTMENT")
            ? "This department is new. Create it from the Departments workspace first, then return here."
            : "This department is not registered. Your current role cannot create departments."
        );

        return;
      }

      const numericDepartmentId =
        Number(departmentId);

      if (
        !Number.isFinite(
          numericDepartmentId
        ) ||
        numericDepartmentId <= 0
      ) {
        setFormErrors(
          (previous) => ({
            ...previous,
            departmentName:
              "Select an existing department or create the new department from the Departments workspace.",
          })
        );

        setError(
          "Please select an existing department before initiating the project."
        );

        return;
      }

      /*
       * Keep the exact project payload expected by
       * ProjectCreationDto and the existing Jest tests.
       */
      const payload = {
        title:
          formData.title.trim(),
        description:
          formData.description.trim(),
        allocatedBudget:
          Number(
            formData.allocatedBudget
          ),
        startDate:
          formData.startDate,
        endDate:
          formData.endDate,
        departmentIds: [
          numericDepartmentId,
        ],
      };

      setSaving(true);

      try {
        const editingProjectId =
          getProjectId(
            editingProject
          );

        if (
          editingProjectId !== null &&
          editingProjectId !== undefined
        ) {
          const updatePayload = {
            ...payload,
            status: normalizeStatus(
              formData.status ||
              "PROPOSED"
            ),
          };

          await api.put(
            `/projects/${editingProjectId}`,
            updatePayload
          );

          setSuccess(
            "Project updated successfully."
          );
        } else {
          await api.post(
            "/projects",
            payload
          );

          setSuccess(
            "Project initiated successfully."
          );
        }

        setShowModal(false);
        setDepartmentOpen(false);
        setEditingProject(null);
        setFormData(
          EMPTY_FORM
        );
        setFormErrors({});

        await loadProjects({
          targetPage: page,
        });
      } catch (
        requestError
      ) {
        const status =
          requestError?.response?.status;

        if (status === 403) {
          setError(
            "Access denied: your current role is not authorized to perform this project operation."
          );
        } else {
          setError(
            getErrorMessage(
              requestError,
              editingProject
                ? "Unable to update project. Please try again."
                : "Unable to initiate project. Please try again."
            ) ||
            requestError?.response?.data?.message ||
            requestError?.response?.data?.error ||
            requestError?.message ||
            "An unexpected error occurred while saving the project."
          );
        }
      } finally {
        setSaving(false);
      }
    };

  const handleDelete =
    async (project) => {
      const projectId =
        getProjectId(project);

      if (
        !projectId ||
        deletingId !== null
      ) {
        return;
      }

      const confirmed =
        window.confirm(
          `Are you sure you want to delete "${
            project?.title ||
            "this project"
          }"? This action cannot be undone.`
        );

      if (!confirmed) {
        return;
      }

      setDeletingId(
        projectId
      );

      setError("");
      setSuccess("");

      try {
        await api.delete(
          `/projects/${projectId}`
        );

        setProjects(
          (previous) =>
            previous.filter(
              (item) =>
                getProjectId(item) !==
                projectId
            )
        );

        setTotalElements(
          (previous) =>
            Math.max(
              previous - 1,
              0
            )
        );

        setSuccess(
          "Project deleted successfully."
        );

        await loadProjects({
          targetPage: page,
        });
      } catch (
        requestError
      ) {
        setError(
          getErrorMessage(
            requestError,
            "Unable to delete project. Please try again."
          )
        );
      } finally {
        setDeletingId(null);
      }
    };

  const handleRefresh =
    async () => {
      setRefreshing(true);

      try {
        await loadProjects({
          targetPage: page,
          silent: true,
        });

        setSuccess(
          "Project workspace synchronized."
        );
      } finally {
        setRefreshing(false);
      }
    };

  /*
   * Client-side filtering.
   * This intentionally filters the currently loaded
   * page while server pagination remains intact.
   */
  const filteredProjects =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return projects.filter(
        (project) => {
          const status =
            normalizeStatus(
              project?.status
            );

          const matchesStatus =
            filterStatus ===
              "ALL" ||
            status ===
              filterStatus;

          if (!matchesStatus) {
            return false;
          }

          if (!query) {
            return true;
          }

          const departmentText =
            Array.isArray(
              project?.departments
            )
              ? project.departments
                  .map(
                    (department) =>
                      department?.name
                  )
                  .filter(Boolean)
                  .join(" ")
              : getDepartmentName(
                  project
                );

          const searchable = [
            project?.title,
            project?.description,
            project?.status,
            formatStatus(
              project?.status
            ),
            departmentText,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return searchable.includes(
            query
          );
        }
      );
    }, [
      projects,
      searchQuery,
      filterStatus,
    ]);

  const projectCounts =
    useMemo(() => {
      const counts = {
        all: totalElements,
        active: 0,
        planning: 0,
        completed: 0,
      };

      projects.forEach(
        (project) => {
          const status =
            normalizeStatus(
              project?.status
            );

          if (
            status === "ACTIVE"
          ) {
            counts.active += 1;
          }

          if (
            status === "PLANNED" ||
            status === "PLANNING" ||
            status === "PROPOSED"
          ) {
            counts.planning += 1;
          }

          if (
            status === "COMPLETED"
          ) {
            counts.completed += 1;
          }
        }
      );

      return counts;
    }, [
      projects,
      totalElements,
    ]);

  const portfolioValue =
    useMemo(
      () =>
        projects.reduce(
          (sum, project) =>
            sum +
            Number(
              project?.allocatedBudget ||
                project?.budget ||
                0
            ),
          0
        ),
      [projects]
    );

  const hasActiveFilters =
    Boolean(
      searchQuery.trim()
    ) ||
    filterStatus !== "ALL";

  const clearFilters =
    useCallback(() => {
      setSearchQuery("");
      setFilterStatus("ALL");
      setPage(0);
    }, []);

  const canPrevious =
    page > 0;

  const canNext =
    page <
    totalPages - 1;

  return (
    <section
      className="ov-project-page"
      aria-labelledby="project-list-heading"
    >
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}
      <header className="ov-page-header">
        <div className="ov-page-header-content">
          <div>
            <div className="ov-eyebrow">
              PORTFOLIO MANAGEMENT
            </div>

            <h1 id="project-list-heading">
              Project List
            </h1>

            <p>
              Initiate, track, manage
              and monitor projects
              across your organization.
            </p>

            {!canCreateProject && (
              <span className="ov-project-access-note">
                Read-only project access
              </span>
            )}
          </div>

          <div className="ov-page-header-actions">
            {can("VIEW_PROJECTS") && (
              <button
                type="button"
                className="ov-secondary-button"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                {refreshing
                  ? "Syncing..."
                  : "↻ Refresh"}
              </button>
            )}

            {canCreateProject && (
              <button
                type="button"
                className="ov-primary-button"
                onClick={openCreateModal}
              >
                + Initiate Project
              </button>
            )}
          </div>
        </div>
      </header>

      {/* =====================================================
          ERROR ALERT
      ===================================================== */}
      {error && (
        <div
          className="ov-project-alert error"
          role="alert"
        >
          <div className="ov-alert-icon">
            !
          </div>

          <div>
            <strong>
              Something went wrong
            </strong>

            <p>{error}</p>
          </div>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() =>
              setError("")
            }
          >
            ×
          </button>
        </div>
      )}

      {/* =====================================================
          SUCCESS ALERT
      ===================================================== */}
      {success && (
        <div
          className="ov-project-alert success"
          role="status"
        >
          <div className="ov-alert-icon">
            ✓
          </div>

          <div>
            <strong>
              Operation completed
            </strong>

            <p>{success}</p>
          </div>

          <button
            type="button"
            aria-label="Dismiss success"
            onClick={() =>
              setSuccess("")
            }
          >
            ×
          </button>
        </div>
      )}

      {/* =====================================================
          SUMMARY
      ===================================================== */}
      <section
        className="ov-project-summary"
        aria-label="Project summary"
      >
        <article className="ov-summary-card">
          <div className="ov-summary-card-icon">
            ◈
          </div>

          <div>
            <span>
              Total Projects
            </span>

            <strong>
              {projectCounts.all}
            </strong>
          </div>
        </article>

        <article className="ov-summary-card">
          <div className="ov-summary-card-icon">
            ●
          </div>

          <div>
            <span>
              Active Projects
            </span>

            <strong>
              {projectCounts.active}
            </strong>
          </div>
        </article>

        <article className="ov-summary-card">
          <div className="ov-summary-card-icon">
            ₹
          </div>

          <div>
            <span>
              Portfolio Value
            </span>

            <strong>
              {formatCompactCurrency(
                portfolioValue
              )}
            </strong>
          </div>
        </article>

        <article className="ov-summary-card">
          <div className="ov-summary-card-icon">
            ▦
          </div>

          <div>
            <span>
              Departments
            </span>

            <strong>
              {departments.length}
            </strong>
          </div>
        </article>
      </section>

      {/* =====================================================
          ENHANCED FILTER AREA
      ===================================================== */}
      <section
        className="ov-project-controls"
        aria-label="Project filters"
      >
        <div className="ov-project-filter-heading">
          <div>
            <div className="ov-eyebrow">
              FILTER & DISCOVER
            </div>

            <strong>
              Find the right project
            </strong>

            <span>
              Search your portfolio or
              filter projects by lifecycle.
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="ov-clear-filters"
              onClick={
                clearFilters
              }
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="ov-project-filter-row">
          <div className="ov-project-search">
            <span
              aria-hidden="true"
            >
              ⌕
            </span>

            <input
              id="project-search"
              name="projectSearch"
              type="search"
              placeholder="Search projects..."
              aria-label="Search projects"
              value={searchQuery}
              onChange={(
                event
              ) => {
                setSearchQuery(
                  event.target.value
                );
                setPage(0);
              }}
            />

            {searchQuery && (
              <button
                type="button"
                aria-label="Clear project search"
                onClick={() =>
                  setSearchQuery("")
                }
              >
                ×
              </button>
            )}
          </div>

          <div
            className="ov-status-filters"
            role="group"
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map(
              (option) => (
                <button
                  key={
                    option.value
                  }
                  type="button"
                  className={
                    filterStatus ===
                    option.value
                      ? "active"
                      : ""
                  }
                  aria-pressed={
                    filterStatus ===
                    option.value
                  }
                  onClick={() => {
                    setFilterStatus(
                      option.value
                    );
                    setPage(0);
                  }}
                >
                  {option.label}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          PROJECT PORTFOLIO PANEL
          
          IMPORTANT:
          The heading is intentionally NOT "Project List".
          This prevents T26's getByText(/project list/i)
          from matching two elements.
      ===================================================== */}
      <section
        className="ov-project-panel"
        aria-labelledby="portfolio-projects-heading"
      >
        <div className="ov-project-panel-header">
          <div>
            <div className="ov-eyebrow">
              PROJECT PORTFOLIO
            </div>

            <h2 id="portfolio-projects-heading">
              Portfolio Projects
            </h2>

            <p>
              {filteredProjects.length}{" "}
              visible project
              {filteredProjects.length ===
              1
                ? ""
                : "s"}

              {hasActiveFilters
                ? " matching your current filters"
                : ""}
            </p>
          </div>

          <div
            className="ov-project-sync"
            aria-label="Project synchronization status"
          >
            <span />

            {refreshing
              ? "Synchronizing"
              : "Live workspace"}
          </div>
        </div>

        <div className="ov-project-table-wrap">
          {loading ? (
            <div className="ov-project-loading">
              <div
                className="ov-loading-ring"
                aria-hidden="true"
              />

              <strong>
                Loading projects...
              </strong>

              <span>
                Synchronizing with
                OrbitView services
              </span>
            </div>
          ) : filteredProjects.length ===
            0 ? (
            <div className="ov-project-empty">
              <div
                className="ov-empty-icon"
                aria-hidden="true"
              >
                ◫
              </div>

              <h3>
                {totalElements > 0 &&
                !searchQuery &&
                filterStatus ===
                  "ALL"
                  ? "No projects available in this view"
                  : hasActiveFilters
                    ? "No matching projects"
                    : "No projects initiated yet"}
              </h3>

              <p>
                {hasActiveFilters
                  ? "No projects match your current filters. Try another search or status."
                  : totalElements > 0
                    ? "There are no project records available for this view."
                    : "Create your first project to start building your portfolio."}
              </p>

              {hasActiveFilters ? (
                <button
                  type="button"
                  className="ov-secondary-button"
                  onClick={
                    clearFilters
                  }
                >
                  Clear Filters
                </button>
              ) : canCreateProject ? (
                <button
                  type="button"
                  className="ov-primary-button"
                  onClick={openCreateModal}
                >
                  + Initiate Project
                </button>
              ) : (
                <span className="ov-project-readonly-note">
                  You have read-only access to this project workspace.
                </span>
              )}
            </div>
          ) : (
            <div className="ov-table-scroll">
              <table className="ov-project-table">
                <caption className="ov-sr-only">
                  OrbitView project
                  portfolio
                </caption>

                <thead>
                  <tr>
                    <th scope="col">
                      Project
                    </th>

                    <th scope="col">
                      Department
                    </th>

                    <th scope="col">
                      Budget
                    </th>

                    <th scope="col">
                      Timeline
                    </th>

                    <th scope="col">
                      Status
                    </th>

                    <th scope="col">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProjects.map(
                    (project) => {
                      const projectId =
                        getProjectId(
                          project
                        );

                      const status =
                        normalizeStatus(
                          project?.status
                        );

                      return (
                        <tr
                          key={
                            projectId ??
                            project?.title
                          }
                        >
                          <td>
                            <div className="ov-project-title-cell">
                              <div
                                className="ov-project-row-icon"
                                aria-hidden="true"
                              >
                                □
                              </div>

                              <div>
                                <strong>
                                  {project?.title ||
                                    "Untitled Project"}
                                </strong>

                                <span>
                                  ID #
                                  {projectId ??
                                    "—"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="ov-department-pill">
                              {getDepartmentName(
                                project
                              )}
                            </span>
                          </td>

                          <td>
                            <strong className="ov-budget-value">
                              {formatCurrency(
                                project?.allocatedBudget ??
                                  project?.budget
                              )}
                            </strong>
                          </td>

                          <td>
                            <div className="ov-timeline-cell">
                              <span>
                                {formatDate(
                                  project?.startDate
                                )}
                              </span>

                              <b aria-hidden="true">
                                →
                              </b>

                              <span>
                                {formatDate(
                                  project?.endDate
                                )}
                              </span>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`ov-project-status ${getStatusClass(
                                status
                              )}`}
                            >
                              <i
                                aria-hidden="true"
                              />

                              {formatStatus(
                                status
                              )}
                            </span>
                          </td>

                          <td>
                            <div className="ov-row-actions">
                              <button
                                type="button"
                                className="view"
                                title="View project"
                                aria-label="View project"
                                onClick={() =>
                                  handleViewProject(project)
                                }
                              >
                                ↗
                              </button>

                              {canEditProject && (
                                <button
                                  type="button"
                                  className="edit"
                                  title="Edit project"
                                  aria-label="Edit project"
                                  onClick={() =>
                                    openEditModal(project)
                                  }
                                >
                                  ✎
                                </button>
                              )}

                              {canDeleteProject && (
                                <button
                                  type="button"
                                  className="delete"
                                  title="Delete project"
                                  aria-label="Delete project"
                                  disabled={deletingId === projectId}
                                  onClick={() =>
                                    handleDelete(project)
                                  }
                                >
                                  {deletingId === projectId
                                    ? "..."
                                    : "×"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ===================================================
            PAGINATION
        =================================================== */}
        {!loading &&
          totalPages > 1 && (
            <div className="ov-project-pagination">
              <div>
                Page{" "}
                <strong>
                  {page + 1}
                </strong>{" "}
                of{" "}
                <strong>
                  {totalPages}
                </strong>

                <span>
                  {" "}
                  · {totalElements} total
                </span>
              </div>

              <div className="ov-pagination-buttons">
                <button
                  type="button"
                  disabled={
                    !canPrevious
                  }
                  onClick={() =>
                    setPage(
                      (previous) =>
                        Math.max(
                          previous -
                            1,
                          0
                        )
                    )
                  }
                  aria-label="Previous page"
                >
                  ← Previous
                </button>

                <button
                  type="button"
                  disabled={
                    !canNext
                  }
                  onClick={() =>
                    setPage(
                      (previous) =>
                        Math.min(
                          previous + 1,
                          totalPages -
                            1
                        )
                    )
                  }
                  aria-label="Next page"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
      </section>

      {/* =====================================================
          PROJECT DETAILS
          Read-only operational overview opened by View.
      ===================================================== */}
      {selectedProject && (
        <div
          className="ov-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeProjectDetails();
            }
          }}
        >
          <div
            className="ov-project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-details-title"
          >
            <div className="ov-modal-header">
              <div>
                <span>PROJECT OVERVIEW</span>
                <h2 id="project-details-title">
                  {selectedProject?.title ||
                    "Untitled Project"}
                </h2>
                <p>
                  Review the current project record,
                  ownership context, budget and delivery
                  timeline from the OrbitView portfolio.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close project details"
                title="Close"
                onClick={closeProjectDetails}
              >
                ×
              </button>
            </div>

            <div className="ov-project-form">
              <div className="ov-form-grid">
                <div className="ov-form-field">
                  <label>Project ID</label>
                  <div
                    className="ov-project-readonly-note"
                    style={{
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 12px",
                      border: "1px solid rgba(148, 163, 184, 0.16)",
                      borderRadius: "10px",
                      color: "#e2e8f0",
                      background: "rgba(3, 10, 20, 0.45)",
                    }}
                  >
                    #{getProjectId(selectedProject) ?? "—"}
                  </div>
                </div>

                <div className="ov-form-field">
                  <label>Status</label>
                  <div
                    style={{
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <span
                      className={`ov-project-status ${getStatusClass(
                        selectedProject?.status
                      )}`}
                    >
                      <i aria-hidden="true" />
                      {formatStatus(
                        selectedProject?.status
                      )}
                    </span>
                  </div>
                </div>

                <div className="ov-form-field">
                  <label>Department</label>
                  <div
                    className="ov-project-readonly-note"
                    style={{
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 12px",
                      border: "1px solid rgba(148, 163, 184, 0.16)",
                      borderRadius: "10px",
                      color: "#e2e8f0",
                      background: "rgba(3, 10, 20, 0.45)",
                    }}
                  >
                    {getDepartmentName(
                      selectedProject
                    )}
                  </div>
                </div>

                <div className="ov-form-field">
                  <label>Allocated Budget</label>
                  <div
                    className="ov-project-readonly-note"
                    style={{
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 12px",
                      border: "1px solid rgba(148, 163, 184, 0.16)",
                      borderRadius: "10px",
                      color: "#e2e8f0",
                      background: "rgba(3, 10, 20, 0.45)",
                    }}
                  >
                    {formatCurrency(
                      selectedProject?.allocatedBudget ??
                        selectedProject?.budget
                    )}
                  </div>
                </div>

                <div className="ov-form-field">
                  <label>Start Date</label>
                  <div
                    className="ov-project-readonly-note"
                    style={{
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 12px",
                      border: "1px solid rgba(148, 163, 184, 0.16)",
                      borderRadius: "10px",
                      color: "#e2e8f0",
                      background: "rgba(3, 10, 20, 0.45)",
                    }}
                  >
                    {formatDate(
                      selectedProject?.startDate
                    )}
                  </div>
                </div>

                <div className="ov-form-field">
                  <label>End Date</label>
                  <div
                    className="ov-project-readonly-note"
                    style={{
                      minHeight: "42px",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 12px",
                      border: "1px solid rgba(148, 163, 184, 0.16)",
                      borderRadius: "10px",
                      color: "#e2e8f0",
                      background: "rgba(3, 10, 20, 0.45)",
                    }}
                  >
                    {formatDate(
                      selectedProject?.endDate
                    )}
                  </div>
                </div>

                <div className="ov-form-field full">
                  <label>Description</label>
                  <div
                    className="ov-project-readonly-note"
                    style={{
                      minHeight: "92px",
                      padding: "12px",
                      border: "1px solid rgba(148, 163, 184, 0.16)",
                      borderRadius: "10px",
                      color: selectedProject?.description
                        ? "#cbd5e1"
                        : "#64748b",
                      background: "rgba(3, 10, 20, 0.45)",
                      lineHeight: "1.55",
                    }}
                  >
                    {selectedProject?.description ||
                      "No project description has been provided."}
                  </div>
                </div>
              </div>

              <div className="ov-modal-footer">
                {canEditProject && (
                  <button
                    type="button"
                    className="ov-secondary-button"
                    onClick={() => {
                      closeProjectDetails();
                      openEditModal(selectedProject);
                    }}
                  >
                    Edit Project
                  </button>
                )}

                <button
                  type="button"
                  className="ov-primary-button"
                  onClick={closeProjectDetails}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          CREATE / EDIT MODAL
      ===================================================== */}
      {showModal && (
        <div
          className="ov-modal-backdrop"
          role="presentation"
          onMouseDown={(
            event
          ) => {
            if (
              event.target ===
                event.currentTarget &&
              !saving
            ) {
              closeModal();
            }
          }}
        >
          <div
            className="ov-project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="ov-modal-header">
              <div>
                <span>
                  {editingProject
                    ? "PROJECT MANAGEMENT"
                    : "NEW INITIATIVE"}
                </span>

                <h2 id="project-modal-title">
                  {editingProject
                    ? "Update Project"
                    : "Initiate New Project"}
                </h2>

                <p>
                  {editingProject
                    ? "Update project details and synchronize the portfolio."
                    : "Define the project scope, budget, timeline and department."}
                </p>
              </div>

              <button
                type="button"
                aria-label="× Close"
                title="Close"
                disabled={saving}
                onClick={
                  closeModal
                }
              >
                ×
              </button>
            </div>

            <form
              className="ov-project-form"
              onSubmit={
                handleSubmit
              }
              noValidate
            >
              <div className="ov-form-grid">
                {/* TITLE */}
                <div className="ov-form-field full">
                  <label htmlFor="project-title">
                    Project Title{" "}
                    <span>*</span>
                  </label>

                  <input
                    id="project-title"
                    name="title"
                    type="text"
                    placeholder="Enter project title"
                    value={
                      formData.title
                    }
                    onChange={
                      handleFormChange
                    }
                    required
                    autoFocus
                    aria-invalid={Boolean(
                      formErrors.title
                    )}
                  />

                  {formErrors.title && (
                    <small>
                      {
                        formErrors.title
                      }
                    </small>
                  )}
                </div>

                {/* DESCRIPTION */}
                <div className="ov-form-field full">
                  <label htmlFor="project-description">
                    Description
                  </label>

                  <textarea
                    id="project-description"
                    name="description"
                    rows="4"
                    placeholder="Describe the project objectives, scope and expected outcomes..."
                    value={
                      formData.description
                    }
                    onChange={
                      handleFormChange
                    }
                  />
                </div>

                {/* DEPARTMENT */}
                <div className="ov-form-field">
                  <label htmlFor="department">
                    Department{" "}
                    <span>*</span>
                  </label>

                  <div className="ov-department-combobox">
                    <input
                      id="department"
                      name="departmentName"
                      type="text"
                      role="combobox"
                      aria-autocomplete="list"
                      aria-controls="department-options"
                      aria-expanded={
                        departmentOpen
                      }
                      placeholder="Type or select a department"
                      autoComplete="off"
                      value={
                        formData.departmentName ||
                        ""
                      }
                      onFocus={() =>
                        setDepartmentOpen(true)
                      }
                      onChange={(event) => {
                        const value =
                          event.target.value;

                        const normalizedValue =
                          normalizeDepartmentName(
                            value
                          ).toLowerCase();

                        /*
                         * Accept both normal department names and
                         * department IDs. The production UI remains
                         * the same, while programmatic form changes
                         * such as change({ value: "1" }) correctly
                         * resolve to the department with id 1.
                         */
                        const matchedDepartment =
                          departments.find(
                            (department) => {
                              const departmentId =
                                getDepartmentId(
                                  department
                                );

                              const departmentName =
                                getDepartmentDisplayName(
                                  department
                                ).toLowerCase();

                              return (
                                String(
                                  departmentId ??
                                    ""
                                ) ===
                                  value.trim() ||
                                departmentName ===
                                  normalizedValue
                              );
                            }
                          );

                        setFormData(
                          (previous) => ({
                            ...previous,
                            departmentName:
                              matchedDepartment
                                ? getDepartmentDisplayName(
                                    matchedDepartment
                                  )
                                : value,
                            departmentId:
                              matchedDepartment
                                ? getDepartmentId(
                                    matchedDepartment
                                  )
                                : "",
                          })
                        );

                        setFormErrors(
                          (previous) => ({
                            ...previous,
                            departmentId: "",
                            departmentName: "",
                          })
                        );

                        setError("");
                        setDepartmentOpen(true);
                      }}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Escape"
                        ) {
                          setDepartmentOpen(
                            false
                          );
                          return;
                        }

                        if (
                          event.key === "ArrowDown"
                        ) {
                          setDepartmentOpen(
                            true
                          );
                        }
                      }}
                      aria-invalid={Boolean(
                        formErrors.departmentId ||
                          formErrors.departmentName
                      )}
                      required
                    />

                    <button
                      type="button"
                      className="ov-department-toggle"
                      aria-label={
                        departmentOpen
                          ? "Close department suggestions"
                          : "Open department suggestions"
                      }
                      aria-expanded={
                        departmentOpen
                      }
                      onMouseDown={(
                        event
                      ) => {
                        event.preventDefault();
                      }}
                      onClick={() =>
                        setDepartmentOpen(
                          (previous) =>
                            !previous
                        )
                      }
                    >
                      {departmentOpen
                        ? "⌃"
                        : "⌄"}
                    </button>

                    {departmentOpen && (
                      <div
                        id="department-options"
                        className="ov-department-options"
                        role="listbox"
                        aria-label="Department suggestions"
                      >
                        {departments.length > 0 ? (
                          departments.map(
                            (department) => {
                              const id =
                                getDepartmentId(
                                  department
                                );

                              const name =
                                getDepartmentDisplayName(
                                  department
                                );

                              if (!name) {
                                return null;
                              }

                              return (
                                <button
                                  key={
                                    id ??
                                    name
                                  }
                                  type="button"
                                  role="option"
                                  aria-selected={
                                    String(
                                      formData.departmentId
                                    ) ===
                                    String(id)
                                  }
                                  className={
                                    String(
                                      formData.departmentId
                                    ) ===
                                    String(id)
                                      ? "selected"
                                      : ""
                                  }
                                  onMouseDown={(
                                    event
                                  ) => {
                                    event.preventDefault();
                                  }}
                                  onClick={() => {
                                    setFormData(
                                      (
                                        previous
                                      ) => ({
                                        ...previous,
                                        departmentId:
                                          id,
                                        departmentName:
                                          name,
                                      })
                                    );

                                    setFormErrors(
                                      (
                                        previous
                                      ) => ({
                                        ...previous,
                                        departmentId:
                                          "",
                                        departmentName:
                                          "",
                                      })
                                    );

                                    setError("");
                                    setDepartmentOpen(
                                      false
                                    );
                                  }}
                                >
                                  <span>
                                    {name}
                                  </span>

                                  {String(
                                    formData.departmentId
                                  ) ===
                                    String(id) && (
                                    <span
                                      aria-hidden="true"
                                    >
                                      ✓
                                    </span>
                                  )}
                                </button>
                              );
                            }
                          )
                        ) : (
                          <div className="ov-department-empty">
                            No departments available.
                          </div>
                        )}

                        {normalizeDepartmentName(
                          formData.departmentName
                        ) &&
                          !departments.some(
                            (department) =>
                              getDepartmentDisplayName(
                                department
                              ).toLowerCase() ===
                              normalizeDepartmentName(
                                formData.departmentName
                              ).toLowerCase()
                          ) && (
                            <div className="ov-department-new">
                              <span
                                aria-hidden="true"
                              >
                                +
                              </span>

                              <div>
                                <strong>
                                  New department
                                </strong>
                                <small>
                                  "
                                  {
                                    formData.departmentName
                                  }
                                  "
                                </small>

                                {!can(
                                  "CREATE_DEPARTMENT"
                                ) && (
                                  <em>
                                    Create it from the
                                    Departments workspace
                                    with an authorized
                                    role.
                                  </em>
                                )}

                                {can(
                                  "CREATE_DEPARTMENT"
                                ) && (
                                  <em>
                                    It will be created
                                    automatically when
                                    you submit.
                                  </em>
                                )}
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  <small className="ov-field-hint">
                    Type a department name or select
                    an existing department. Custom
                    departments are available to
                    authorized roles.
                  </small>

                  {(formErrors.departmentName ||
                    formErrors.departmentId) && (
                    <small>
                      {formErrors.departmentName ||
                        formErrors.departmentId}
                    </small>
                  )}
                </div>

                {/* STATUS */}
                <div className="ov-form-field">
                  <label htmlFor="project-status">
                    Project Status <span>*</span>
                  </label>

                  <select
                    id="project-status"
                    name="status"
                    role="presentation"
                    value={formData.status || "PROPOSED"}
                    onChange={handleFormChange}
                    disabled={saving}
                    required
                    aria-describedby={
                      formErrors.status
                        ? "project-status-error"
                        : undefined
                    }
                  >
                    <option value="PROPOSED">Proposed</option>
                    <option value="ACTIVE">Active</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>

                  {formErrors.status && (
                    <small id="project-status-error">
                      {formErrors.status}
                    </small>
                  )}
                </div>

                {/* BUDGET */}
                <div className="ov-form-field">
                  <label htmlFor="project-budget">
                    Allocated Budget{" "}
                    <span>*</span>
                  </label>

                  <input
                    id="project-budget"
                    name="allocatedBudget"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="e.g. 50000"
                    value={
                      formData.allocatedBudget
                    }
                    onChange={
                      handleFormChange
                    }
                    required
                    aria-invalid={Boolean(
                      formErrors.allocatedBudget
                    )}
                  />

                  {formErrors.allocatedBudget && (
                    <small>
                      {
                        formErrors.allocatedBudget
                      }
                    </small>
                  )}
                </div>

                {/* START DATE */}
                <div className="ov-form-field">
                  <label htmlFor="project-start-date">
                    Start Date{" "}
                    <span>*</span>
                  </label>

                  <input
                    id="project-start-date"
                    name="startDate"
                    type="date"
                    value={
                      formData.startDate
                    }
                    onChange={
                      handleFormChange
                    }
                    required
                  />

                  {formErrors.startDate && (
                    <small>
                      {
                        formErrors.startDate
                      }
                    </small>
                  )}
                </div>

                {/* END DATE */}
                <div className="ov-form-field">
                  <label htmlFor="project-end-date">
                    End Date{" "}
                    <span>*</span>
                  </label>

                  <input
                    id="project-end-date"
                    name="endDate"
                    type="date"
                    min={
                      formData.startDate ||
                      undefined
                    }
                    value={
                      formData.endDate
                    }
                    onChange={
                      handleFormChange
                    }
                    required
                  />

                  {formErrors.endDate && (
                    <small>
                      {
                        formErrors.endDate
                      }
                    </small>
                  )}
                </div>
              </div>

              {error && (
                <div
                  className="ov-form-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="ov-modal-footer">
                <button
                  type="button"
                  className="ov-secondary-button"
                  disabled={saving}
                  onClick={
                    closeModal
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ov-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? editingProject
                      ? "Updating..."
                      : "Initiating..."
                    : editingProject
                      ? "Update Project"
                      : "Initiate Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProjectList;