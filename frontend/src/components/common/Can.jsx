import React from "react";
import { useSelector } from "react-redux";
import { hasPermission, hasAnyPermission } from "../../security/permissions";

const Can = ({
  permission,
  permissions = [],
  mode = "any",
  children,
  fallback = null,
}) => {
  const role = useSelector(
    (state) => state.auth?.user?.role
  );

  const allowed = permission
    ? hasPermission(role, permission)
    : mode === "all"
      ? permissions.every((item) =>
          hasPermission(role, item)
        )
      : hasAnyPermission(role, permissions);

  return allowed ? children : fallback;
};

export default Can;