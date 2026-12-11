import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import "./Register.css";

const roles = [
  {
    value: "STRATEGIC_DIRECTOR",
    label: "Strategic Director",
    description:
      "Organization-wide strategy, project oversight, budgets and executive decisions.",
    short: "Executive control",
  },
  {
    value: "DEPARTMENT_HEAD",
    label: "Department Head",
    description:
      "Manage department operations, projects, resources and departmental budgets.",
    short: "Department management",
  },
  {
    value: "PROJECT_MANAGER",
    label: "Project Manager",
    description:
      "Manage projects, timelines, milestones, team coordination and delivery.",
    short: "Project management",
  },
  {
    value: "RESOURCE_CONTRIBUTOR",
    label: "Resource Contributor",
    description:
      "Work on assigned projects and contribute allocated skills and resources.",
    short: "Project contributor",
  },
  {
    value: "FINANCE_OFFICER",
    label: "Finance Officer",
    description:
      "Monitor budgets, financial activity and organization-level financial reporting.",
    short: "Financial control",
  },
];

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "RESOURCE_CONTRIBUTOR",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedRole = useMemo(
    () => roles.find((role) => role.value === formData.role),
    [formData.role]
  );

  const passwordStrength = useMemo(() => {
    const password = formData.password;

    if (!password) {
      return {
        score: 0,
        label: "Not set",
        className: "weak",
      };
    }

    let score = 0;

    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
      return {
        score,
        label: "Weak",
        className: "weak",
      };
    }

    if (score <= 3) {
      return {
        score,
        label: "Moderate",
        className: "medium",
      };
    }

    return {
      score,
      label: "Strong",
      className: "strong",
    };
  }, [formData.password]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const username = formData.username.trim();
    const email = formData.email.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;
    const role = formData.role;

    if (!username) {
      setError("Please enter a username.");
      return;
    }

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!role) {
      setError("Please select an account role.");
      return;
    }

    try {
      setLoading(true);

      // confirmPassword is only used by the frontend.
      // It is NOT sent to the Spring Boot API.
      const payload = {
        username,
        email,
        password,
        role,
      };

      await authService.register(payload);

      setSuccess("Account created successfully. Redirecting to login...");

      setFormData({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "RESOURCE_CONTRIBUTOR",
      });

      setTimeout(() => {
        navigate("/login");
      }, 1400);
    } catch (err) {
      const serverMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Unable to create the account.";

      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-shell">

        {/* LEFT PANEL */}
        <section className="register-showcase">

          <div className="showcase-grid"></div>

          <div className="showcase-content">
            <div className="brand-lockup">
              <div className="brand-mark">
                <span className="brand-mark-line"></span>
                <span className="brand-mark-line"></span>
                <span className="brand-mark-dot"></span>
              </div>

              <div>
                <div className="brand-name">OrbitView</div>
                <div className="brand-edition">ENTERPRISE EDITION</div>
              </div>
            </div>

            <div className="showcase-copy">
              <span className="eyebrow">BUILD YOUR WORKSPACE</span>

              <h1>
                Create your
                <br />
                <span>OrbitView</span> account.
              </h1>

              <p>
                Join a centralized workspace designed to help your organization
                manage projects, resources, departments and budgets with clarity.
              </p>
            </div>

            <div className="feature-list">

              <div className="feature-item">
                <div className="feature-icon">01</div>
                <div>
                  <strong>Project visibility</strong>
                  <span>
                    Keep initiatives and timelines organized.
                  </span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">02</div>
                <div>
                  <strong>Resource control</strong>
                  <span>
                    Allocate people where they create the most value.
                  </span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">03</div>
                <div>
                  <strong>Department intelligence</strong>
                  <span>
                    Understand budgets, activity and performance.
                  </span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">04</div>
                <div>
                  <strong>Strategic decisions</strong>
                  <span>
                    Turn operational data into informed decisions.
                  </span>
                </div>
              </div>
            </div>

            <div className="showcase-footer">
              <div className="status-dot"></div>
              <span>ORBITVIEW ORGANIZATIONAL NETWORK ONLINE</span>
            </div>
          </div>

          <div className="orb orb-one"></div>
          <div className="orb orb-two"></div>
          <div className="orb orb-three"></div>
        </section>

        {/* RIGHT PANEL */}
        <section className="register-form-panel">

          <div className="form-topbar">
            <div>
              <span className="form-kicker">GET STARTED</span>
              <h2>Create Account</h2>
              <p>Set up your OrbitView organizational access.</p>
            </div>

            <div className="security-chip">
              <span className="security-dot"></span>
              SECURE
            </div>
          </div>

          {error && (
            <div className="register-alert register-alert-error">
              <span className="alert-icon">!</span>
              <div>
                <strong>Registration failed</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="register-alert register-alert-success">
              <span className="alert-icon">✓</span>
              <div>
                <strong>Account created</strong>
                <p>{success}</p>
              </div>
            </div>
          )}

          <form className="register-form" onSubmit={handleSubmit}>

            {/* USERNAME */}
            <div className="form-field">
              <label htmlFor="username">USERNAME</label>

              <div className="input-shell">
                <span className="input-symbol">@</span>

                <input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                  disabled={loading}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="form-field">
              <label htmlFor="email">EMAIL ADDRESS</label>

              <div className="input-shell">
                <span className="input-symbol">✉</span>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-row">

              {/* PASSWORD */}
              <div className="form-field">
                <label htmlFor="password">PASSWORD</label>

                <div className="input-shell">
                  <span className="input-symbol">●</span>

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="visibility-button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "◉" : "○"}
                  </button>
                </div>

                <div className="password-strength">
                  <div className="strength-track">
                    <span
                      className={`strength-fill ${passwordStrength.className}`}
                      style={{
                        width: `${Math.min(
                          (passwordStrength.score / 5) * 100,
                          100
                        )}%`,
                      }}
                    ></span>
                  </div>

                  <span
                    className={`strength-label ${passwordStrength.className}`}
                  >
                    {passwordStrength.label}
                  </span>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="form-field">
                <label htmlFor="confirmPassword">CONFIRM PASSWORD</label>

                <div className="input-shell">
                  <span className="input-symbol">●</span>

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="visibility-button"
                    onClick={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? "◉" : "○"}
                  </button>
                </div>

                {formData.confirmPassword && (
                  <div
                    className={`password-match ${
                      formData.password === formData.confirmPassword
                        ? "match"
                        : "no-match"
                    }`}
                  >
                    {formData.password === formData.confirmPassword
                      ? "✓ Passwords match"
                      : "Passwords do not match"}
                  </div>
                )}
              </div>
            </div>

            {/* ROLE */}
            <div className="form-field">
              <div className="role-heading">
                <label htmlFor="role">ACCOUNT ROLE</label>

                <span className="role-count">
                  {roles.length} access levels
                </span>
              </div>

              <div className="role-select-shell">
                <span className="input-symbol">◆</span>

                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={loading}
                >
                  {roles.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>

                <span className="select-arrow">⌄</span>
              </div>

              {/* ROLE INFORMATION */}
              <div className="selected-role-card">
                <div className="selected-role-icon">
                  {formData.role === "STRATEGIC_DIRECTOR" && "◆"}
                  {formData.role === "DEPARTMENT_HEAD" && "▣"}
                  {formData.role === "PROJECT_MANAGER" && "◈"}
                  {formData.role === "RESOURCE_CONTRIBUTOR" && "●"}
                  {formData.role === "FINANCE_OFFICER" && "$"}
                </div>

                <div className="selected-role-content">
                  <div className="selected-role-top">
                    <strong>{selectedRole?.label}</strong>
                    <span>{selectedRole?.short}</span>
                  </div>

                  <p>{selectedRole?.description}</p>
                </div>
              </div>
            </div>

            {/* CREATE BUTTON */}
            <button
              className="create-account-button"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  Creating account...
                </>
              ) : (
                <>
                  Create OrbitView Account
                  <span className="button-arrow">→</span>
                </>
              )}
            </button>

            <div className="signin-row">
              <span>Already have an OrbitView account?</span>
              <Link to="/login">Sign in</Link>
            </div>
          </form>

          <div className="form-footer">
            <span>✓</span>
            <span>JWT authentication</span>
            <i></i>
            <span>Spring Security 6</span>
            <i></i>
            <span>OrbitView Platform</span>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;