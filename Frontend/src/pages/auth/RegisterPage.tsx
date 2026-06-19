import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BrandLogo } from "../../components/brand/BrandLogo";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export function RegisterPage() {
  const { register, token } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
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
      await register({ fullName, email, password });
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to register");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__brand">
        <div className="auth-page__brand-content">
          <BrandLogo size="lg" showTagline variant="light" />
          <p style={{ color: "rgba(255,255,255,0.85)", lineHeight: 1.65, maxWidth: 400, marginTop: "2rem" }}>
            Join thousands of growers using connected data to improve yields and reduce waste.
          </p>
        </div>
      </div>

      <div className="auth-page__form">
        <div className="surface" style={{ width: "min(440px, 100%)", padding: "2rem" }}>
          <h1 style={{ margin: "0 0 0.25rem", fontSize: "1.5rem" }}>Create your account</h1>
          <p className="muted" style={{ margin: "0 0 1.5rem", fontSize: 14 }}>
            Get started with HarvestWise Technologies
          </p>

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
            <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input
              label="Password"
              type="password"
              hint="Minimum 8 characters with uppercase, lowercase, and number"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error ? <p className="error-text" style={{ margin: 0, fontSize: 13 }}>{error}</p> : null}

            <Button type="submit" disabled={busy} style={{ width: "100%" }}>
              {busy ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p style={{ marginTop: 20, textAlign: "center", fontSize: 13 }} className="muted">
            Already have an account?{" "}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Sign in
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
