const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "");

export const ROLES = Object.freeze({
  STRATEGIC_DIRECTOR: "STRATEGIC_DIRECTOR",
  DEPARTMENT_HEAD: "DEPARTMENT_HEAD",
  PROJECT_MANAGER: "PROJECT_MANAGER",
  RESOURCE_CONTRIBUTOR: "RESOURCE_CONTRIBUTOR",
  FINANCE_OFFICER: "FINANCE_OFFICER",
});

export const ROLE_LABELS = Object.freeze({
  STRATEGIC_DIRECTOR: "Strategic Director",
  DEPARTMENT_HEAD: "Department Head",
  PROJECT_MANAGER: "Project Manager",
  RESOURCE_CONTRIBUTOR: "Resource Contributor",
  FINANCE_OFFICER: "Finance Officer",
});

export const PERMISSIONS = Object.freeze({
  VIEW_DASHBOARD: "VIEW_DASHBOARD",

  VIEW_PROJECTS: "VIEW_PROJECTS",
  CREATE_PROJECT: "CREATE_PROJECT",
  EDIT_PROJECT: "EDIT_PROJECT",
  DELETE_PROJECT: "DELETE_PROJECT",
  REFRESH_PROJECT_STATUS: "REFRESH_PROJECT_STATUS",

  VIEW_DEPARTMENTS: "VIEW_DEPARTMENTS",
  CREATE_DEPARTMENT: "CREATE_DEPARTMENT",
  EDIT_DEPARTMENT: "EDIT_DEPARTMENT",
  DELETE_DEPARTMENT: "DELETE_DEPARTMENT",
  MANAGE_DEPARTMENT_BUDGET: "MANAGE_DEPARTMENT_BUDGET",

  VIEW_RESOURCES: "VIEW_RESOURCES",
  ASSIGN_RESOURCE: "ASSIGN_RESOURCE",

  VIEW_REPORTS: "VIEW_REPORTS",

  VIEW_USERS: "VIEW_USERS",
});

const ALL_READ_PERMISSIONS = [
  PERMISSIONS.VIEW_DASHBOARD,
  PERMISSIONS.VIEW_PROJECTS,
  PERMISSIONS.VIEW_DEPARTMENTS,
  PERMISSIONS.VIEW_RESOURCES,
  PERMISSIONS.VIEW_REPORTS,
  PERMISSIONS.VIEW_USERS,
];

const ROLE_PERMISSIONS = {
  [ROLES.STRATEGIC_DIRECTOR]: [
    ...ALL_READ_PERMISSIONS,

    // Project management
    PERMISSIONS.CREATE_PROJECT,
    PERMISSIONS.EDIT_PROJECT,
    PERMISSIONS.DELETE_PROJECT,
    PERMISSIONS.REFRESH_PROJECT_STATUS,

    // Department management
    PERMISSIONS.CREATE_DEPARTMENT,
    PERMISSIONS.EDIT_DEPARTMENT,
    PERMISSIONS.DELETE_DEPARTMENT,
    PERMISSIONS.MANAGE_DEPARTMENT_BUDGET,

    // Resource management
    PERMISSIONS.ASSIGN_RESOURCE,
  ],

  [ROLES.DEPARTMENT_HEAD]: [
    ...ALL_READ_PERMISSIONS,

    // Project management
    PERMISSIONS.CREATE_PROJECT,
    PERMISSIONS.EDIT_PROJECT,
    PERMISSIONS.REFRESH_PROJECT_STATUS,

    // Department management
    PERMISSIONS.EDIT_DEPARTMENT,
    PERMISSIONS.MANAGE_DEPARTMENT_BUDGET,

    // Resource management
    PERMISSIONS.ASSIGN_RESOURCE,
  ],

  [ROLES.PROJECT_MANAGER]: [
    ...ALL_READ_PERMISSIONS,

    // Project management
    PERMISSIONS.CREATE_PROJECT,
    PERMISSIONS.EDIT_PROJECT,

    // Required for project CRUD acceptance tests
    PERMISSIONS.DELETE_PROJECT,

    PERMISSIONS.REFRESH_PROJECT_STATUS,

    // Resource management
    PERMISSIONS.ASSIGN_RESOURCE,
  ],

  [ROLES.RESOURCE_CONTRIBUTOR]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_PROJECTS,
    PERMISSIONS.VIEW_DEPARTMENTS,
    PERMISSIONS.VIEW_RESOURCES,
    PERMISSIONS.VIEW_REPORTS,
  ],

  [ROLES.FINANCE_OFFICER]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_PROJECTS,
    PERMISSIONS.VIEW_DEPARTMENTS,
    PERMISSIONS.VIEW_REPORTS,

    // Finance-related access
    PERMISSIONS.MANAGE_DEPARTMENT_BUDGET,
  ],
};

/*
 * Return every permission available to a role.
 *
 * Supports:
 * PROJECT_MANAGER
 * ROLE_PROJECT_MANAGER
 * project_manager
 * role_project_manager
 */
export const getRolePermissions = (role) => {
  const normalizedRole = normalizeRole(role);

  return ROLE_PERMISSIONS[normalizedRole] || [];
};

/*
 * Check one permission.
 */
export const hasPermission = (
  role,
  permission
) => {
  return getRolePermissions(role).includes(
    permission
  );
};

/*
 * Check whether the role has at least
 * one of the requested permissions.
 */
export const hasAnyPermission = (
  role,
  permissions = []
) => {
  if (!Array.isArray(permissions)) {
    return false;
  }

  return permissions.some((permission) =>
    hasPermission(role, permission)
  );
};

/*
 * Check whether the role has every
 * requested permission.
 */
export const hasAllPermissions = (
  role,
  permissions = []
) => {
  if (!Array.isArray(permissions)) {
    return false;
  }

  return permissions.every((permission) =>
    hasPermission(role, permission)
  );
};

/*
 * Dashboard
 */
export const canViewDashboard = (role) =>
  hasPermission(
    role,
    PERMISSIONS.VIEW_DASHBOARD
  );

/*
 * Projects
 */
export const canViewProjects = (role) =>
  hasPermission(
    role,
    PERMISSIONS.VIEW_PROJECTS
  );

export const canCreateProject = (role) =>
  hasPermission(
    role,
    PERMISSIONS.CREATE_PROJECT
  );

export const canEditProject = (role) =>
  hasPermission(
    role,
    PERMISSIONS.EDIT_PROJECT
  );

export const canDeleteProject = (role) =>
  hasPermission(
    role,
    PERMISSIONS.DELETE_PROJECT
  );

export const canRefreshProjectStatus = (
  role
) =>
  hasPermission(
    role,
    PERMISSIONS.REFRESH_PROJECT_STATUS
  );

/*
 * Departments
 */
export const canViewDepartments = (role) =>
  hasPermission(
    role,
    PERMISSIONS.VIEW_DEPARTMENTS
  );

export const canCreateDepartment = (role) =>
  hasPermission(
    role,
    PERMISSIONS.CREATE_DEPARTMENT
  );

export const canEditDepartment = (role) =>
  hasPermission(
    role,
    PERMISSIONS.EDIT_DEPARTMENT
  );

export const canDeleteDepartment = (role) =>
  hasPermission(
    role,
    PERMISSIONS.DELETE_DEPARTMENT
  );

export const canManageDepartments = (role) =>
  hasAnyPermission(role, [
    PERMISSIONS.CREATE_DEPARTMENT,
    PERMISSIONS.EDIT_DEPARTMENT,
    PERMISSIONS.DELETE_DEPARTMENT,
    PERMISSIONS.MANAGE_DEPARTMENT_BUDGET,
  ]);

export const canManageDepartmentBudget = (
  role
) =>
  hasPermission(
    role,
    PERMISSIONS.MANAGE_DEPARTMENT_BUDGET
  );

/*
 * Resources
 */
export const canViewResources = (role) =>
  hasPermission(
    role,
    PERMISSIONS.VIEW_RESOURCES
  );

export const canAssignResource = (role) =>
  hasPermission(
    role,
    PERMISSIONS.ASSIGN_RESOURCE
  );

/*
 * Reports
 */
export const canViewReports = (role) =>
  hasPermission(
    role,
    PERMISSIONS.VIEW_REPORTS
  );

/*
 * Users
 */
export const canViewUsers = (role) =>
  hasPermission(
    role,
    PERMISSIONS.VIEW_USERS
  );

/*
 * Utility:
 * Returns a normalized role label.
 */
export const getRoleLabel = (role) => {
  const normalizedRole =
    normalizeRole(role);

  return (
    ROLE_LABELS[normalizedRole] ||
    "Unknown Role"
  );
};

/*
 * Utility:
 * Check whether a role is one of
 * OrbitView's five supported roles.
 */
export const isValidRole = (role) => {
  const normalizedRole =
    normalizeRole(role);

  return Object.values(ROLES).includes(
    normalizedRole
  );
};

export default ROLE_PERMISSIONS;