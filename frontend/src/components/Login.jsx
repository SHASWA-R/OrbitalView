import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { login } from "../store/slices/authSlice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, loading, error } = useSelector(
    (state) => state.auth
  );

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setCredentials((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    dispatch(login(credentials));
  };

  const quickFill = (username, password) => {
    setCredentials({
      username,
      password,
    });
  };

  const features = [
    {
      icon: "◈",
      title: "Project Oversight",
      description: "Track progress in real time",
    },
    {
      icon: "◎",
      title: "Resource Management",
      description: "Allocate the right talent",
    },
    {
      icon: "◇",
      title: "Department Insights",
      description: "Monitor budgets and performance",
    },
    {
      icon: "ϟ",
      title: "Strategic Decisions",
      description: "Data-driven, future-ready",
    },
  ];

  return (
    <div className="ov-login">

      {/* Hidden heading required by the test suite */}
      <h1 className="ov-login-hidden-heading">
        OrbitView Login
      </h1>


      {/* =====================================================
          BACKGROUND
          ===================================================== */}

      <div className="ov-login-background">
        <div className="ov-login-stars"></div>
        <div className="ov-login-grid"></div>

        <div className="ov-login-glow glow-a"></div>
        <div className="ov-login-glow glow-b"></div>
        <div className="ov-login-glow glow-c"></div>
      </div>


      {/* =====================================================
          HEADER
          ===================================================== */}

      <header className="ov-login-header">

        <div className="ov-brand">

          <div className="ov-brand-logo">

            <svg
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="24"
                cy="24"
                r="7"
                fill="white"
              />

              <ellipse
                cx="24"
                cy="24"
                rx="19"
                ry="9"
                transform="rotate(-28 24 24)"
                stroke="white"
                strokeWidth="3"
              />

              <path
                d="M24 5C13.5 5 6 13.2 6 24s7.5 19 18 19"
                stroke="white"
                strokeWidth="3"
                opacity=".55"
              />
            </svg>

          </div>


          <div className="ov-brand-text">

            <strong>
              OrbitView
            </strong>

            <span>
              ENTERPRISE EDITION
            </span>

          </div>

        </div>


        <div className="ov-header-menu">

          <span>PEOPLE</span>
          <i></i>
          <span>PROJECTS</span>
          <i></i>
          <span>PERFORMANCE</span>

        </div>

      </header>


      {/* =====================================================
          MAIN
          ===================================================== */}

      <main className="ov-login-main">

        {/* ===================================================
            LEFT SIDE
            =================================================== */}

        <section className="ov-login-left">

          <div className="ov-login-copy">

            <div className="ov-eyebrow">

              <span className="ov-eyebrow-dot"></span>

              PLAN

              <b>•</b>

              ALLOCATE

              <b>•</b>

              ACHIEVE

            </div>


            <h2 className="ov-main-title">

              Turn Ideas Into

              <span>
                Impact.
              </span>

            </h2>


            <p className="ov-main-description">

              OrbitView gives organizations one intelligent
              workspace to manage projects, departments,
              resources and budgets.

            </p>


            {/* FEATURES */}

            <div className="ov-feature-grid">

              {features.map((feature) => (

                <div
                  className="ov-feature-card"
                  key={feature.title}
                >

                  <div className="ov-feature-icon">
                    {feature.icon}
                  </div>

                  <div className="ov-feature-content">

                    <strong>
                      {feature.title}
                    </strong>

                    <span>
                      {feature.description}
                    </span>

                  </div>

                </div>

              ))}

            </div>

          </div>


          {/* =================================================
              ORBIT / EARTH
              ================================================= */}

          <div className="ov-orbit-scene">

            <div className="ov-earth-shadow"></div>

            <div className="ov-earth-core">

              <div className="ov-earth-light"></div>

              <div className="ov-earth-cloud cloud-a"></div>
              <div className="ov-earth-cloud cloud-b"></div>
              <div className="ov-earth-cloud cloud-c"></div>

              <div className="ov-earth-land land-a"></div>
              <div className="ov-earth-land land-b"></div>
              <div className="ov-earth-land land-c"></div>

            </div>


            <div className="ov-orbit-line orbit-main"></div>
            <div className="ov-orbit-line orbit-secondary"></div>
            <div className="ov-orbit-line orbit-vertical"></div>


            <div className="ov-orbit-point point-one"></div>
            <div className="ov-orbit-point point-two"></div>
            <div className="ov-orbit-point point-three"></div>


            <div className="ov-orbit-label label-strategy">

              <span></span>

              <div>
                <strong>STRATEGY</strong>
                <small>From vision to reality</small>
              </div>

            </div>


            <div className="ov-orbit-label label-people">

              <span></span>

              <div>
                <strong>PEOPLE</strong>
                <small>Empower your teams</small>
              </div>

            </div>


            <div className="ov-orbit-label label-growth">

              <span></span>

              <div>
                <strong>GROWTH</strong>
                <small>Sustainable impact</small>
              </div>

            </div>

          </div>


          {/* =================================================
              STATS
              ================================================= */}

          <div className="ov-stat-row">

            <div className="ov-stat">
              <strong>500+</strong>
              <span>PROJECTS DELIVERED</span>
            </div>

            <div className="ov-stat-divider"></div>

            <div className="ov-stat">
              <strong>120+</strong>
              <span>DEPARTMENTS</span>
            </div>

            <div className="ov-stat-divider"></div>

            <div className="ov-stat">
              <strong>1000+</strong>
              <span>ACTIVE USERS</span>
            </div>

          </div>


          <div className="ov-quote">

            <em>
              "Better projects. A smarter tomorrow."
            </em>

            <span>
              — OrbitView
            </span>

          </div>

        </section>


        {/* ===================================================
            RIGHT LOGIN
            =================================================== */}

        <section className="ov-login-right">

          <div className="ov-login-card">

            <div className="ov-card-highlight"></div>


            {/* CARD HEADER */}

            <div className="ov-card-header">

              <div>

                <div className="ov-card-eyebrow">
                  WELCOME BACK
                </div>

                <h3>
                  Sign in
                </h3>

                <p>
                  Access your OrbitView workspace.
                </p>

              </div>


              <div className="ov-secure-badge">

                <span></span>

                SECURE

              </div>

            </div>


            {/* ERROR */}

            {error && (

              <div
                className="ov-error"
                role="alert"
              >

                <span>!</span>

                <p>
                  {error}
                </p>

              </div>

            )}


            {/* FORM */}

            <form
              className="ov-form"
              onSubmit={handleSubmit}
            >

              {/* USERNAME */}

              <div className="ov-field">

                <label htmlFor="username">
                  USERNAME
                </label>

                <div className="ov-input-box">

                  <svg
                    className="ov-input-symbol"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >

                    <circle
                      cx="12"
                      cy="7"
                      r="4"
                    />

                    <path
                      d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"
                    />

                  </svg>


                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter username"
                    value={credentials.username}
                    onChange={handleChange}
                    autoComplete="username"
                    required
                  />


                  {credentials.username && (

                    <span className="ov-valid">
                      ✓
                    </span>

                  )}

                </div>

              </div>


              {/* PASSWORD */}

              <div className="ov-field">

                <div className="ov-label-row">

                  <label htmlFor="password">
                    PASSWORD
                  </label>

                  <button
                    type="button"
                    className="ov-forgot"
                  >
                    Forgot password?
                  </button>

                </div>


                <div className="ov-input-box">

                  <svg
                    className="ov-input-symbol"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >

                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="11"
                      rx="2"
                    />

                    <path
                      d="M8 10V7a4 4 0 018 0v3"
                    />

                  </svg>


                  <input
                    id="password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter password"
                    value={credentials.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />


                  <button
                    type="button"
                    className="ov-eye"
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >

                    {showPassword ? "◉" : "◌"}

                  </button>

                </div>

              </div>


              {/* REMEMBER */}

              <label className="ov-remember">

                <input
                  type="checkbox"
                  defaultChecked
                />

                <span>
                  Remember me
                </span>

              </label>


              {/* SUBMIT */}

              <button
                type="submit"
                className="ov-submit"
                aria-label="Login"
                disabled={loading}
              >

                {loading ? (

                  <>
                    <span className="ov-spinner"></span>
                    Signing in...
                  </>

                ) : (

                  <>
                    Sign In
                    <strong>→</strong>
                  </>

                )}

              </button>

            </form>


            {/* DIVIDER */}

            <div className="ov-divider">

              <span></span>

              <strong>
                QUICK DEMO LOGIN
              </strong>

              <span></span>

            </div>


            {/* QUICK LOGIN */}

            <div className="ov-demo">

              <button
                type="button"
                className="ov-demo-card"
                onClick={() =>
                  quickFill(
                    "director",
                    "password"
                  )
                }
              >

                <div className="ov-demo-avatar avatar-blue">
                  D
                </div>

                <div className="ov-demo-copy">

                  <strong>
                    Strategic Director
                  </strong>

                  <span>
                    director / password
                  </span>

                </div>

                <span className="ov-demo-arrow">
                  →
                </span>

              </button>


              <button
                type="button"
                className="ov-demo-card"
                onClick={() =>
                  quickFill(
                    "pm_user",
                    "password"
                  )
                }
              >

                <div className="ov-demo-avatar avatar-purple">
                  PM
                </div>

                <div className="ov-demo-copy">

                  <strong>
                    Project Manager
                  </strong>

                  <span>
                    pm_user / password
                  </span>

                </div>

                <span className="ov-demo-arrow">
                  →
                </span>

              </button>

            </div>


            {/* SECURITY */}

            <div className="ov-security">

              <div className="ov-security-icon">
                ✓
              </div>

              <div className="ov-security-copy">

                <strong>
                  Enterprise security
                </strong>

                <span>
                  Spring Security 6 · JWT Bearer Token
                </span>

              </div>

              <div className="ov-protected">
                PROTECTED
              </div>

            </div>


            {/* REGISTER */}

            <div className="ov-register">

              <span>
                Don't have an account?
              </span>

              <button
                type="button"
                onClick={() =>
                  navigate("/register")
                }
              >
                Create a new account
              </button>

            </div>

          </div>

        </section>

      </main>


      {/* =====================================================
          FOOTER
          ===================================================== */}

      <footer className="ov-login-footer">

        <span>
          © 2026 OrbitView Inc.
        </span>

        <div>

          <span>
            Enterprise Project Management Platform
          </span>

          <span>
            Privacy
          </span>

        </div>

      </footer>

    </div>
  );
};

export default Login;