import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BrandLogo } from "../../components/brand/BrandLogo";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to login");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__brand">
        <div className="auth-page__brand-content">
          <BrandLogo size="lg" showTagline variant="light" />
          <h2 style={{ color: "#fff", fontSize: "1.75rem", fontWeight: 800, marginTop: "2.5rem", maxWidth: 360, lineHeight: 1.2 }}>
            Smarter Farming. <span style={{ color: "var(--lime)" }}>Stronger Future.</span>
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", lineHeight: 1.65, maxWidth: 400, marginTop: "1rem" }}>
            AI-powered farm monitoring, real-time insights, and connected solutions for modern agriculture.
          </p>
        </div>
      </div>

      <div className="auth-page__form">
        <div className="surface" style={{ width: "min(420px, 100%)", padding: "2rem" }}>
          <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.5rem" }}>Welcome back</h1>
          <p className="muted" style={{ margin: "0 0 1.5rem", fontSize: 14 }}>
            Sign in to your HarvestWise dashboard
          </p>

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
            />

            {error ? <p className="error-text" style={{ margin: 0, fontSize: 13 }}>{error}</p> : null}

            <Button type="submit" disabled={busy} style={{ width: "100%", marginTop: 4 }}>
              {busy ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p style={{ marginTop: 20, textAlign: "center", fontSize: 13 }} className="muted">
            Don&apos;t have an account?{" "}
            <Link to="/register" style={{ fontWeight: 600 }}>
              Create one
            </Link>
          </p>
          <p style={{ marginTop: 12, textAlign: "center", fontSize: 13 }}>
            <Link to="/" className="muted">
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
