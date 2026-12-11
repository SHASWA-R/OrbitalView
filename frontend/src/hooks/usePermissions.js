import { useSelector } from "react-redux";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getRolePermissions,
  getRoleLabel,
  isValidRole,
  PERMISSIONS,
} from "../security/permissions";

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "");

const usePermissions = () => {
  const auth = useSelector((state) => state.auth || {});
  const user = auth.user || null;

  const rawRole = user?.role || null;
  const role = normalizeRole(rawRole);

  const can = (permission) => {
    if (!permission || !role) return false;
    return hasPermission(role, permission);
  };

  const canAny = (permissions = []) => {
    if (!role || !Array.isArray(permissions)) return false;
    return hasAnyPermission(role, permissions);
  };

  const canAll = (permissions = []) => {
    if (!role || !Array.isArray(permissions)) return false;
    return hasAllPermissions(role, permissions);
  };

  return {
    /* =========================
       USER / ROLE INFORMATION
       ========================= */

    user,

    role,

    rawRole,

    roleLabel: getRoleLabel(role),

    isValidRole: isValidRole(role),

    isAuthenticated: Boolean(auth.token && user),

    permissions: getRolePermissions(role),

    /* =========================
       GENERIC PERMISSION CHECKS
       ========================= */

    can,

    canAny,

    canAll,

    /* =========================
       DASHBOARD
       ========================= */

    canViewDashboard: can(
      PERMISSIONS.VIEW_DASHBOARD
    ),

    /* =========================
       PROJECT PERMISSIONS
       ========================= */

    canViewProjects: can(
      PERMISSIONS.VIEW_PROJECTS
    ),

    canCreateProject: can(
      PERMISSIONS.CREATE_PROJECT
    ),

    canEditProject: can(
      PERMISSIONS.EDIT_PROJECT
    ),

    canDeleteProject: can(
      PERMISSIONS.DELETE_PROJECT
    ),

    canRefreshProjectStatus: can(
      PERMISSIONS.REFRESH_PROJECT_STATUS
    ),

    canManageProjects: canAny([
      PERMISSIONS.CREATE_PROJECT,
      PERMISSIONS.EDIT_PROJECT,
      PERMISSIONS.DELETE_PROJECT,
      PERMISSIONS.REFRESH_PROJECT_STATUS,
    ]),

    /* =========================
       DEPARTMENT PERMISSIONS
       ========================= */

    canViewDepartments: can(
      PERMISSIONS.VIEW_DEPARTMENTS
    ),

    canCreateDepartment: can(
      PERMISSIONS.CREATE_DEPARTMENT
    ),

    canEditDepartment: can(
      PERMISSIONS.EDIT_DEPARTMENT
    ),

    canDeleteDepartment: can(
      PERMISSIONS.DELETE_DEPARTMENT
    ),

    canManageDepartmentBudget: can(
      PERMISSIONS.MANAGE_DEPARTMENT_BUDGET
    ),

    canManageDepartments: canAny([
      PERMISSIONS.CREATE_DEPARTMENT,
      PERMISSIONS.EDIT_DEPARTMENT,
      PERMISSIONS.DELETE_DEPARTMENT,
      PERMISSIONS.MANAGE_DEPARTMENT_BUDGET,
    ]),

    /* =========================
       RESOURCE PERMISSIONS
       ========================= */

    canViewResources: can(
      PERMISSIONS.VIEW_RESOURCES
    ),

    canAssignResource: can(
      PERMISSIONS.ASSIGN_RESOURCE
    ),

    canManageResources: can(
      PERMISSIONS.ASSIGN_RESOURCE
    ),

    /* =========================
       REPORT PERMISSIONS
       ========================= */

    canViewReports: can(
      PERMISSIONS.VIEW_REPORTS
    ),

    /* =========================
       USER MANAGEMENT
       ========================= */

    canViewUsers: can(
      PERMISSIONS.VIEW_USERS
    ),

    /* =========================
       ROLE HELPERS
       ========================= */

    isDirector:
      role === "STRATEGIC_DIRECTOR",

    isDepartmentHead:
      role === "DEPARTMENT_HEAD",

    isProjectManager:
      role === "PROJECT_MANAGER",

    isResourceContributor:
      role === "RESOURCE_CONTRIBUTOR",

    isFinanceOfficer:
      role === "FINANCE_OFFICER",

    /* =========================
       ROLE GROUPS
       ========================= */

    isManagementRole: [
      "STRATEGIC_DIRECTOR",
      "DEPARTMENT_HEAD",
      "PROJECT_MANAGER",
    ].includes(role),

    isOperationalRole: [
      "PROJECT_MANAGER",
      "RESOURCE_CONTRIBUTOR",
    ].includes(role),

    isFinanceRole:
      role === "FINANCE_OFFICER",

    /* =========================
       CONVENIENCE CHECKS
       ========================= */

    canAccessProjects: can(
      PERMISSIONS.VIEW_PROJECTS
    ),

    canAccessDepartments: can(
      PERMISSIONS.VIEW_DEPARTMENTS
    ),

    canAccessResources: can(
      PERMISSIONS.VIEW_RESOURCES
    ),

    canAccessReports: can(
      PERMISSIONS.VIEW_REPORTS
    ),

    canManageAnything: canAny([
      PERMISSIONS.CREATE_PROJECT,
      PERMISSIONS.EDIT_PROJECT,
      PERMISSIONS.DELETE_PROJECT,
      PERMISSIONS.CREATE_DEPARTMENT,
      PERMISSIONS.EDIT_DEPARTMENT,
      PERMISSIONS.DELETE_DEPARTMENT,
      PERMISSIONS.MANAGE_DEPARTMENT_BUDGET,
      PERMISSIONS.ASSIGN_RESOURCE,
    ]),
  };
};

export default usePermissions;