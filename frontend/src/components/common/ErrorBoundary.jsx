import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("OrbitView ErrorBoundary:", error);
    console.error("OrbitView Error Info:", errorInfo);

    if (typeof this.props.onError === "function") {
      this.props.onError(error, errorInfo);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const {
      title = "Something went wrong.",
      message = "OrbitView encountered an unexpected error. Please try again.",
    } = this.props;

    return (
      <main
        className="error-boundary"
        role="alert"
        data-testid="error-boundary"
      >
        <div className="error-boundary-card">
          <div
            className="error-boundary-icon"
            aria-hidden="true"
          >
            !
          </div>

          <div className="error-boundary-content">
            <span className="error-boundary-eyebrow">
              ORBITVIEW SYSTEM
            </span>

            <h1>{title}</h1>

            <p>{message}</p>

            <div className="error-boundary-actions">
              <button
                type="button"
                className="error-boundary-primary"
                onClick={this.handleReset}
              >
                Try Again
              </button>

              <button
                type="button"
                className="error-boundary-secondary"
                onClick={this.handleReload}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;