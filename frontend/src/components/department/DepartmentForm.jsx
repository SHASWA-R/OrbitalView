import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchDepartments } from "../../store/slices/departmentSlice";
import api from "../../services/api";
import "./DepartmentForm.css";

const PAGE_SIZE = 5;

// const EMPTY_FORM = {
//   name: "",
//   code: "",
//   totalAnnualBudget: "",
// };

const normalizeText = (value) =>
  String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");

const getErrorMessage = (error, fallback) => {
  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  const responseMessage = error?.response?.data?.message;
  if (
    typeof responseMessage === "string" &&
    responseMessage.trim()
  ) {
    return responseMessage.trim();
  }

  const responseError = error?.response?.data?.error;
  if (
    typeof responseError === "string" &&
    responseError.trim()
  ) {
    return responseError.trim();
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

const DepartmentForm = ({ department = null, onClose, onSaved }) => {
  const dispatch = useDispatch();

  const firstInputRef = useRef(null);

  const isEditing = Boolean(department?.id);

  const [form, setForm] = useState({
    name: normalizeText(department?.name),
    code: normalizeText(department?.code),
    totalAnnualBudget:
      department?.totalAnnualBudget ??
      department?.annualBudget ??
      department?.budget ??
      "",
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 50);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, saving]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setSubmitError("");
  };

  const validate = () => {
    const nextErrors = {};

    const name = normalizeText(form.name);
    const code = normalizeText(form.code);
    const budget = Number(form.totalAnnualBudget);

    if (!name) {
      nextErrors.name = "Department name is required.";
    } else if (name.length < 2) {
      nextErrors.name =
        "Department name must contain at least 2 characters.";
    } else if (name.length > 100) {
      nextErrors.name =
        "Department name must not exceed 100 characters.";
    }

    if (!code) {
      nextErrors.code = "Department code is required.";
    } else if (code.length < 2) {
      nextErrors.code =
        "Department code must contain at least 2 characters.";
    } else if (code.length > 30) {
      nextErrors.code =
        "Department code must not exceed 30 characters.";
    }

    if (
      form.totalAnnualBudget === "" ||
      !Number.isFinite(budget) ||
      budget <= 0
    ) {
      nextErrors.totalAnnualBudget =
        "Annual budget must be greater than zero.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    if (!validate()) {
      return;
    }

    const payload = {
      name: normalizeText(form.name),
      code: normalizeText(form.code).toUpperCase(),
      totalAnnualBudget: Number(form.totalAnnualBudget),
    };

    try {
      setSaving(true);
      setSubmitError("");

      let response;

      if (isEditing) {
        response = await api.put(
          `/departments/${department.id}`,
          payload
        );
      } else {
        response = await api.post(
          "/departments",
          payload
        );
      }

      if (onSaved) {
        await onSaved(response?.data);
      } else {
        await dispatch(
          fetchDepartments({
            page: 0,
            size: PAGE_SIZE,
          })
        );
      }

      onClose?.();
    } catch (error) {
      console.error(
        isEditing
          ? "Unable to update department:"
          : "Unable to create department:",
        error
      );

      setSubmitError(
        getErrorMessage(
          error,
          isEditing
            ? "Unable to update department. Please try again."
            : "Unable to create department. Please try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleOverlayClick = (event) => {
    if (
      event.target === event.currentTarget &&
      !saving
    ) {
      onClose?.();
    }
  };

  return (
    <div
      className="department-form-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="department-form-title"
      onMouseDown={handleOverlayClick}
    >
      <div
        className="department-form-modal"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="department-form-topline" />

        <button
          type="button"
          className="department-form-close"
          onClick={onClose}
          disabled={saving}
          aria-label="Close department form"
          title="Close"
        >
          ×
        </button>

        <div className="department-form-hero">
          <div className="department-form-icon">
            {isEditing ? "✎" : "+"}
          </div>

          <div className="department-form-heading">
            <span className="department-form-eyebrow">
              {isEditing
                ? "ORGANIZATIONAL CONTROL"
                : "ORGANIZATIONAL SETUP"}
            </span>

            <h2 id="department-form-title">
              {isEditing
                ? "Edit Department"
                : "Add New Department"}
            </h2>

            <p>
              {isEditing
                ? "Update the department profile and annual financial allocation."
                : "Create a new organizational unit with its code and annual budget."}
            </p>
          </div>
        </div>

        <div className="department-form-divider" />

        {submitError && (
          <div
            className="department-form-alert"
            role="alert"
          >
            <span className="department-form-alert-icon">
              !
            </span>

            <div>
              <strong>
                {isEditing
                  ? "Unable to update department"
                  : "Unable to create department"}
              </strong>

              <p>{submitError}</p>
            </div>

            <button
              type="button"
              onClick={() => setSubmitError("")}
              aria-label="Dismiss department error"
            >
              ×
            </button>
          </div>
        )}

        <form
          className="department-create-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="department-form-grid">
            <div className="department-field department-field-full">
              <label htmlFor="department-name">
                Department Name
                <span>*</span>
              </label>

              <div
                className={`department-control ${
                  errors.name ? "has-error" : ""
                }`}
              >
                <span
                  className="department-control-icon"
                  aria-hidden="true"
                >
                  ◈
                </span>

                <input
                  ref={firstInputRef}
                  id="department-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateField(
                      "name",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Information Technology"
                  autoComplete="organization"
                  maxLength={100}
                  disabled={saving}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name
                      ? "department-name-error"
                      : "department-name-help"
                  }
                />
              </div>

              {errors.name ? (
                <small
                  id="department-name-error"
                  className="department-field-error"
                >
                  {errors.name}
                </small>
              ) : (
                <small id="department-name-help">
                  Use the official organizational department name.
                </small>
              )}
            </div>

            <div className="department-field">
              <label htmlFor="department-code">
                Department Code
                <span>*</span>
              </label>

              <div
                className={`department-control ${
                  errors.code ? "has-error" : ""
                }`}
              >
                <span
                  className="department-control-icon"
                  aria-hidden="true"
                >
                  #
                </span>

                <input
                  id="department-code"
                  name="code"
                  type="text"
                  value={form.code}
                  onChange={(event) =>
                    updateField(
                      "code",
                      event.target.value
                    )
                  }
                  placeholder="e.g. DEPT-IT"
                  autoComplete="off"
                  maxLength={30}
                  disabled={saving}
                  aria-invalid={Boolean(errors.code)}
                  aria-describedby={
                    errors.code
                      ? "department-code-error"
                      : "department-code-help"
                  }
                />
              </div>

              {errors.code ? (
                <small
                  id="department-code-error"
                  className="department-field-error"
                >
                  {errors.code}
                </small>
              ) : (
                <small id="department-code-help">
                  Short unique identifier for the department.
                </small>
              )}
            </div>

            <div className="department-field">
              <label htmlFor="department-budget">
                Annual Budget
                <span>*</span>
              </label>

              <div
                className={`department-control budget-control ${
                  errors.totalAnnualBudget
                    ? "has-error"
                    : ""
                }`}
              >
                <span
                  className="department-control-icon budget-symbol"
                  aria-hidden="true"
                >
                  ₹
                </span>

                <input
                  id="department-budget"
                  name="totalAnnualBudget"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={form.totalAnnualBudget}
                  onChange={(event) =>
                    updateField(
                      "totalAnnualBudget",
                      event.target.value
                    )
                  }
                  placeholder="e.g. 1000000"
                  disabled={saving}
                  aria-invalid={Boolean(
                    errors.totalAnnualBudget
                  )}
                  aria-describedby={
                    errors.totalAnnualBudget
                      ? "department-budget-error"
                      : "department-budget-help"
                  }
                />
              </div>

              {errors.totalAnnualBudget ? (
                <small
                  id="department-budget-error"
                  className="department-field-error"
                >
                  {errors.totalAnnualBudget}
                </small>
              ) : (
                <small id="department-budget-help">
                  Starting annual allocation for this department.
                </small>
              )}
            </div>
          </div>

          <div className="department-budget-preview">
            <div className="department-budget-preview-icon">
              ₹
            </div>

            <div>
              <span>INITIAL FINANCIAL ALLOCATION</span>

              <strong>
                {form.totalAnnualBudget
                  ? formatCurrency(
                      form.totalAnnualBudget
                    )
                  : "₹0"}
              </strong>

              <small>
                Remaining budget will initially match
                the annual allocation.
              </small>
            </div>
          </div>

          <div className="department-form-actions">
            <button
              type="button"
              className="department-form-button secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="department-form-button primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="department-button-spinner" />
                  {isEditing
                    ? "Saving Changes..."
                    : "Creating Department..."}
                </>
              ) : (
                <>
                  <span aria-hidden="true">
                    {isEditing ? "✓" : "+"}
                  </span>

                  {isEditing
                    ? "Save Changes"
                    : "Create Department"}
                </>
              )}
            </button>
          </div>
        </form>

        <div className="department-form-footer">
          <span>
            <i />
            Secure organizational configuration
          </span>

          <span>
            {isEditing
              ? "Changes are synchronized with OrbitView services."
              : "Department data is synchronized with OrbitView services."}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DepartmentForm;