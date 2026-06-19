import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    console.error("React Error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "#0a0f0d",
          color: "#eef8f0",
          fontFamily: "Inter, sans-serif",
          textAlign: "center",
          padding: "1.5rem"
        }}>
          <div style={{ maxWidth: "600px" }}>
            <h1 style={{ fontSize: "1.75rem", marginBottom: "1rem", color: "#8fd14f" }}>
              Oops! Something went wrong.
            </h1>
            <p style={{ fontSize: "1rem", marginBottom: "1rem", color: "#9bb5a6" }}>
              {this.state.error?.message || "An unexpected error occurred."}
            </p>
            <p style={{ fontSize: "0.9rem", color: "#5a7a6a", whiteSpace: "pre-wrap" }}>
              {this.state.error?.stack}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: "1.5rem",
                padding: "0.75rem 1.5rem",
                background: "#8fd14f",
                color: "#082a20",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: "pointer",
                fontSize: "1rem"
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
