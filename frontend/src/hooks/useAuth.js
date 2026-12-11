import { useSelector } from "react-redux";
import {
  ROLES,
  hasPermission,
} from "../security/permissions";

const useAuth = () => {
  const auth = useSelector(
    (state) => state.auth || {}
  );

  const user = auth.user || null;
  const role = user?.role || null;

  const hasRole = (roles) => {
    if (!role) {
      return false;
    }

    if (typeof roles === "string") {
      return role === roles;
    }

    if (Array.isArray(roles)) {
      return roles.includes(role);
    }

    return false;
  };

  return {
    user,
    role,
    isAuthenticated: Boolean(auth.token && user),

    hasRole,

    hasPermission: (permission) =>
      hasPermission(role, permission),

    isDirector:
      role === ROLES.STRATEGIC_DIRECTOR,

    isDeptHead:
      role === ROLES.DEPARTMENT_HEAD,

    isPM:
      role === ROLES.PROJECT_MANAGER,

    isResourceContributor:
      role === ROLES.RESOURCE_CONTRIBUTOR,

    isFinanceOfficer:
      role === ROLES.FINANCE_OFFICER,
  };
};

export default useAuth;