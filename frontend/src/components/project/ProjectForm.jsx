import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createProject,
  updateProject,
  fetchProjects,
} from "../../store/slices/projectSlice";
import { fetchDepartments } from "../../store/slices/departmentSlice";

const STATUS_OPTIONS = [
  { value: "PLANNING", label: "Planning" },
  { value: "ON_HOLD", label: "On Hold" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const ProjectForm = ({ project, onClose }) => {
  const dispatch = useDispatch();

  const { items: departments = [], loading: departmentsLoading } =
    useSelector((state) => state.departments || {});

  const [form, setForm] = useState({
    title: project?.title || "",
    description: project?.description || "",
    allocatedBudget:
      project?.allocatedBudget !== undefined &&
      project?.allocatedBudget !== null
        ? project.allocatedBudget
        : "",
    startDate: project?.startDate || "",
    endDate: project?.endDate || "",
    departmentId: project?.departments?.[0]?.id || "",
    status: project?.status || "PLANNING",
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 0, size: 100 }));
  }, [dispatch]);

  useEffect(() => {
    if (project) {
      setForm({
        title: project.title || "",
        description: project.description || "",
        allocatedBudget:
          project.allocatedBudget !== undefined &&
          project.allocatedBudget !== null
            ? project.allocatedBudget
            : "",
        startDate: project.startDate || "",
        endDate: project.endDate || "",
        departmentId: project.departments?.[0]?.id || "",
        status: project.status || "PLANNING",
      });
    }
  }, [project]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setSubmitError("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Project title is required.";
    }

    if (!form.departmentId) {
      newErrors.departmentId = "Please select a department.";
    }

    if (
      form.allocatedBudget === "" ||
      form.allocatedBudget === null ||
      Number(form.allocatedBudget) <= 0
    ) {
      newErrors.allocatedBudget = "Allocated budget must be greater than 0.";
    }

    if (form.startDate && form.endDate) {
      const start = new Date(form.startDate);
      const end = new Date(form.endDate);

      if (end < start) {
        newErrors.endDate = "End date cannot be before the start date.";
      }
    }

    if (!form.status) {
      newErrors.status = "Please select a project status.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    const payload = {
      ...form,
      departmentIds: [Number(form.departmentId)],
      allocatedBudget: Number(form.allocatedBudget),
      status: form.status,
    };

    delete payload.departmentId;

    try {
      if (project) {
        await dispatch(
          updateProject({
            id: project.id,
            data: payload,
          })
        ).unwrap();
      } else {
        await dispatch(createProject(payload)).unwrap();
      }

      await dispatch(
        fetchProjects({
          page: 0,
          size: 5,
        })
      );

      onClose();
    } catch (err) {
      const message =
        typeof err === "string"
          ? err
          : err?.message || "Unable to save project. Please try again.";

      setSubmitError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 id="project-form-title">
              {project ? "Update Project" : "Initiate New Project"}
            </h2>

            <p className="modal-subtitle">
              {project
                ? "Update project information and current status."
                : "Create a new project and configure its initial details."}
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close project form"
            disabled={saving}
          >
            ×
          </button>
        </div>

        {submitError && (
          <div
            className="form-error-alert"
            role="alert"
            aria-live="polite"
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="project-title">Project Title *</label>

            <input
              id="project-title"
              type="text"
              name="title"
              placeholder="Enter project title"
              value={form.title}
              onChange={handleChange}
              required
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "title-error" : undefined}
            />

            {errors.title && (
              <span id="title-error" className="field-error">
                {errors.title}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="department-id">Department *</label>

            <select
              id="department-id"
              name="departmentId"
              value={form.departmentId}
              onChange={handleChange}
              required
              disabled={departmentsLoading || saving}
              aria-invalid={Boolean(errors.departmentId)}
              aria-describedby={
                errors.departmentId ? "department-error" : undefined
              }
            >
              <option value="">
                {departmentsLoading
                  ? "Loading departments..."
                  : "Select Department"}
              </option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>

            {errors.departmentId && (
              <span id="department-error" className="field-error">
                {errors.departmentId}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="allocated-budget">Allocated Budget *</label>

            <input
              id="allocated-budget"
              type="number"
              name="allocatedBudget"
              placeholder="e.g. 50000"
              min="1"
              step="0.01"
              value={form.allocatedBudget}
              onChange={handleChange}
              disabled={Boolean(project) || saving}
              required
              aria-invalid={Boolean(errors.allocatedBudget)}
              aria-describedby={
                errors.allocatedBudget ? "budget-error" : undefined
              }
            />

            {errors.allocatedBudget && (
              <span id="budget-error" className="field-error">
                {errors.allocatedBudget}
              </span>
            )}

            {project && (
              <small className="field-help">
                Allocated budget cannot be changed while editing a project.
              </small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="project-status">Project Status *</label>

            <select
              id="project-status"
              name="status"
              value={form.status}
              onChange={handleChange}
              required
              disabled={saving}
              aria-invalid={Boolean(errors.status)}
              aria-describedby={errors.status ? "status-error" : undefined}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            {errors.status && (
              <span id="status-error" className="field-error">
                {errors.status}
              </span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="start-date">Start Date</label>

              <input
                id="start-date"
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="end-date">End Date</label>

              <input
                id="end-date"
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                disabled={saving}
                aria-invalid={Boolean(errors.endDate)}
                aria-describedby={errors.endDate ? "end-date-error" : undefined}
              />

              {errors.endDate && (
                <span id="end-date-error" className="field-error">
                  {errors.endDate}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="project-description">Description</label>

            <textarea
              id="project-description"
              name="description"
              placeholder="Enter project description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              disabled={saving}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
            >
              {saving
                ? project
                  ? "Updating..."
                  : "Creating..."
                : project
                ? "Update Project"
                : "Initiate Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;