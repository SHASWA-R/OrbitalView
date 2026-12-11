import useAuth from "../../hooks/useAuth";

const WithRole = ({
  roles = [],
  children,
  fallback = null,
}) => {
  const { hasRole } = useAuth();

  return hasRole(roles) ? children : fallback;
};

export default WithRole;