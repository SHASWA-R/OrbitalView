import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { assignResource } from "../../store/slices/allocationSlice";
import api from "../../services/api";

const RESOURCE_ROLES = [
  "Developer",
  "Designer",
  "QA Engineer",
  "Project Lead",
  "Business Analyst",
];

const ResourceAssign = ({ projectId, onClose }) => {
  const dispatch = useDispatch();

  const allocationState = useSelector(
    (state) => state.allocations || {}
  );

  const {
    loading: reduxLoading = false,
    error: reduxError = null,
  } = allocationState;

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");

  const [form, setForm] = useState({
    userId: "",
    projectId: projectId || "",
    allocationPercentage: "",
    role: "Developer",
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isClosing, setIsClosing] = useState(false);

  const isSubmitting = reduxLoading || isClosing;

  useEffect(() => {
    setForm((previous) => ({
      ...previous,
      projectId: projectId || "",
    }));
  }, [projectId]);

  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      setUsersLoading(true);
      setUsersError("");

      try {
        const response = await api.get("/users");

        if (!active) {
          return;
        }

        const responseData = response?.data;

        let loadedUsers = [];

        if (Array.isArray(responseData)) {
          loadedUsers = responseData;
        } else if (Array.isArray(responseData?.content)) {
          loadedUsers = responseData.content;
        } else if (Array.isArray(responseData?.items)) {
          loadedUsers = responseData.items;
        } else if (Array.isArray(responseData?.data)) {
          loadedUsers = responseData.data;
        }

        setUsers(loadedUsers);
      } catch (error) {
        if (!active) {
          return;
        }

        setUsers([]);

        setUsersError(
          error?.response?.data?.message ||
            error?.response?.data?.error ||
            "Unable to load users. Please try again."
        );
      } finally {
        if (active) {
          setUsersLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      active = false;
    };
  }, []);

  const selectedUser = useMemo(() => {
    return users.find(
      (user) => String(user?.id) === String(form.userId)
    );
  }, [users, form.userId]);

  const getUserDisplayName = (user) => {
    if (!user) {
      return "Unknown User";
    }

    return (
      user.username ||
      user.name ||
      user.fullName ||
      user.email ||
      `User ${user.id}`
    );
  };

  const getErrorMessage = (error) => {
    if (typeof error === "string") {
      return error;
    }

    return (
      error?.message ||
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      "Failed to assign resource. Please try again."
    );
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setSubmitError("");
    setSuccessMessage("");
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.projectId) {
      nextErrors.projectId = "Project information is missing.";
    } else if (
      Number.isNaN(Number(form.projectId)) ||
      Number(form.projectId) <= 0
    ) {
      nextErrors.projectId = "Invalid project.";
    }

    if (!form.userId) {
      nextErrors.userId = "Please select a user.";
    } else if (!selectedUser) {
      nextErrors.userId = "Selected user could not be found.";
    }

    if (
      form.allocationPercentage === "" ||
      form.allocationPercentage === null
    ) {
      nextErrors.allocationPercentage =
        "Allocation percentage is required.";
    } else {
      const percentage = Number(form.allocationPercentage);

      if (Number.isNaN(percentage)) {
        nextErrors.allocationPercentage =
          "Enter a valid allocation percentage.";
      } else if (percentage < 1 || percentage > 100) {
        nextErrors.allocationPercentage =
          "Allocation must be between 1% and 100%.";
      }
    }

    if (!form.role) {
      nextErrors.role = "Please select a role.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setSubmitError("");
    setSuccessMessage("");

    const valid = validateForm();

    if (!valid) {
      return;
    }

    const payload = {
      userId: Number(form.userId),
      projectId: Number(form.projectId),
      allocationPercentage: Number(
        form.allocationPercentage
      ),
      role: form.role,
    };

    try {
      await dispatch(assignResource(payload)).unwrap();

      setSuccessMessage(
        "Resource assigned successfully."
      );

      setIsClosing(true);

      window.setTimeout(() => {
        if (typeof onClose === "function") {
          onClose();
        }
      }, 650);
    } catch (error) {
      setIsClosing(false);
      setSubmitError(getErrorMessage(error));
    }
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }

    if (typeof onClose === "function") {
      onClose();
    }
  };

  const handleOverlayMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  };

  const combinedError =
    submitError ||
    (typeof reduxError === "string" ? reduxError : "");

  return (
    <div
      className="ov-resource-overlay"
      role="presentation"
      onMouseDown={handleOverlayMouseDown}
    >
      <section
        className="ov-resource-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resource-assign-title"
        aria-describedby="resource-assign-description"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="ov-resource-header">
          <div className="ov-resource-heading">
            <span className="ov-resource-eyebrow">
              Resource Management
            </span>

            <h2 id="resource-assign-title">
              Assign Resource
            </h2>

            <p id="resource-assign-description">
              Add a team member to this project and define
              their allocation and project role.
            </p>
          </div>

          <button
            type="button"
            className="ov-resource-close"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close resource assignment dialog"
          >
            ×
          </button>
        </div>

        <form
          className="ov-resource-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {combinedError && (
            <div
              className="ov-resource-alert ov-resource-alert-error"
              role="alert"
              aria-live="assertive"
            >
              <span className="ov-resource-alert-icon">
                !
              </span>

              <span>{combinedError}</span>
            </div>
          )}

          {usersError && (
            <div
              className="ov-resource-alert ov-resource-alert-error"
              role="alert"
              aria-live="assertive"
            >
              <span className="ov-resource-alert-icon">
                !
              </span>

              <span>{usersError}</span>
            </div>
          )}

          {successMessage && (
            <div
              className="ov-resource-alert ov-resource-alert-success"
              role="status"
              aria-live="polite"
            >
              <span className="ov-resource-alert-icon">
                ✓
              </span>

              <span>{successMessage}</span>
            </div>
          )}

          <div className="ov-resource-field">
            <label htmlFor="resource-user">
              User <span>*</span>
            </label>

            <select
              id="resource-user"
              name="userId"
              value={form.userId}
              onChange={handleChange}
              disabled={usersLoading || isSubmitting}
              required
              aria-invalid={Boolean(errors.userId)}
              aria-describedby={
                errors.userId
                  ? "resource-user-error"
                  : undefined
              }
            >
              <option value="">
                {usersLoading
                  ? "Loading users..."
                  : users.length === 0
                    ? "No users available"
                    : "Select User"}
              </option>

              {users.map((user) => (
                <option
                  key={user.id}
                  value={user.id}
                >
                  {getUserDisplayName(user)}
                  {user.role ? ` (${user.role})` : ""}
                </option>
              ))}
            </select>

            {errors.userId && (
              <small
                id="resource-user-error"
                className="ov-resource-field-error"
              >
                {errors.userId}
              </small>
            )}

            {selectedUser && (
              <div className="ov-resource-selected-user">
                <div className="ov-resource-avatar">
                  {getUserDisplayName(selectedUser)
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <strong>
                    {getUserDisplayName(selectedUser)}
                  </strong>

                  {selectedUser.email && (
                    <span>{selectedUser.email}</span>
                  )}

                  {selectedUser.role && (
                    <span>
                      Current role: {selectedUser.role}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="ov-resource-field">
            <label htmlFor="resource-allocation">
              Allocation Percentage <span>*</span>
            </label>

            <div className="ov-resource-input-wrap">
              <input
                id="resource-allocation"
                type="number"
                name="allocationPercentage"
                value={form.allocationPercentage}
                onChange={handleChange}
                placeholder="e.g. 50"
                min="1"
                max="100"
                step="1"
                disabled={isSubmitting}
                required
                aria-invalid={Boolean(
                  errors.allocationPercentage
                )}
                aria-describedby={
                  errors.allocationPercentage
                    ? "resource-allocation-error"
                    : "resource-allocation-help"
                }
              />

              <span>%</span>
            </div>

            {errors.allocationPercentage ? (
              <small
                id="resource-allocation-error"
                className="ov-resource-field-error"
              >
                {errors.allocationPercentage}
              </small>
            ) : (
              <small
                id="resource-allocation-help"
                className="ov-resource-field-help"
              >
                Enter a percentage between 1% and 100%.
              </small>
            )}
          </div>

          <div className="ov-resource-field">
            <label htmlFor="resource-role">
              Project Role <span>*</span>
            </label>

            <select
              id="resource-role"
              name="role"
              value={form.role}
              onChange={handleChange}
              disabled={isSubmitting}
              required
              aria-invalid={Boolean(errors.role)}
              aria-describedby={
                errors.role
                  ? "resource-role-error"
                  : undefined
              }
            >
              <option value="">
                Select Role
              </option>

              {RESOURCE_ROLES.map((role) => (
                <option
                  key={role}
                  value={role}
                >
                  {role}
                </option>
              ))}
            </select>

            {errors.role && (
              <small
                id="resource-role-error"
                className="ov-resource-field-error"
              >
                {errors.role}
              </small>
            )}
          </div>

          <div className="ov-resource-summary">
            <div className="ov-resource-summary-icon">
              +
            </div>

            <div className="ov-resource-summary-content">
              <span>Assignment Summary</span>

              <strong>
                {selectedUser
                  ? getUserDisplayName(selectedUser)
                  : "No user selected"}
              </strong>

              <p>
                {form.allocationPercentage
                  ? `${form.allocationPercentage}% allocation`
                  : "Allocation not specified"}
                {" · "}
                {form.role || "Role not specified"}
              </p>
            </div>
          </div>

          <div className="ov-resource-actions">
            <button
              type="button"
              className="ov-resource-secondary"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="ov-resource-primary"
              disabled={
                isSubmitting ||
                usersLoading ||
                Boolean(usersError)
              }
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span
                    className="ov-resource-spinner"
                    aria-hidden="true"
                  />
                  Assigning...
                </>
              ) : (
                <>
                  <span aria-hidden="true">+</span>
                  Assign Resource
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default ResourceAssign;