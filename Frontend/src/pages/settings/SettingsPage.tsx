import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { sendTestSms, updateProfile } from "../../api/auth";
import { useAuth } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../lib/apiError";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export function SettingsPage() {
  const { user, logout, refreshCurrentUser } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? "");
  const [smsAlertsEnabled, setSmsAlertsEnabled] = useState(user?.smsAlertsEnabled ?? false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPhoneNumber(user?.phoneNumber ?? "");
    setSmsAlertsEnabled(user?.smsAlertsEnabled ?? false);
  }, [user]);

  async function onSaveProfile(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await updateProfile({ phoneNumber: phoneNumber.trim() || null, smsAlertsEnabled });
      await refreshCurrentUser();
      setMessage("Profile saved.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not save profile"));
    } finally {
      setBusy(false);
    }
  }

  async function onTestSms() {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const result = await sendTestSms();
      setMessage(result.sent ? "Test SMS sent!" : result.reason ?? "SMS not sent");
    } catch (err) {
      setError(getApiErrorMessage(err, "Test SMS failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <p className="page-subtitle" style={{ marginTop: 0 }}>
        Account, SMS alerts, and farm configuration
      </p>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        <Card accent>
          <h3 style={{ marginTop: 0 }}>Profile</h3>
          <p style={{ margin: "4px 0", color: "var(--text-muted)" }}>Name</p>
          <p style={{ margin: "0 0 12px", fontWeight: 600 }}>{user?.fullName}</p>
          <p style={{ margin: "4px 0", color: "var(--text-muted)" }}>Email</p>
          <p style={{ margin: "0 0 12px", fontWeight: 600 }}>{user?.email}</p>
          <p style={{ margin: "4px 0", color: "var(--text-muted)" }}>Role</p>
          <p style={{ margin: 0, fontWeight: 600 }}>{user?.globalRole}</p>
        </Card>

        <Card>
          <h3 style={{ marginTop: 0 }}>SMS alerts</h3>
          <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>
            Receive text messages for severe weather, urgent crop diagnoses, and low soil moisture (requires Twilio on
            server).
          </p>
          <form onSubmit={(e) => void onSaveProfile(e)} style={{ display: "grid", gap: 12, marginTop: 12 }}>
            <Input
              label="Mobile number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+2348012345678"
              hint="Include country code (E.164 format)"
            />
            <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={smsAlertsEnabled}
                onChange={(e) => setSmsAlertsEnabled(e.target.checked)}
              />
              Enable SMS alerts for WARNING and CRITICAL events
            </label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button type="submit" disabled={busy}>
                Save alert settings
              </Button>
              <Button type="button" variant="secondary" disabled={busy} onClick={() => void onTestSms()}>
                Send test SMS
              </Button>
            </div>
            {message ? <p style={{ margin: 0, color: "var(--lime)", fontSize: 13 }}>{message}</p> : null}
            {error ? <p className="error-text" style={{ margin: 0 }}>{error}</p> : null}
          </form>
        </Card>

        <Card>
          <h3 style={{ marginTop: 0 }}>Farm management</h3>
          <p style={{ color: "var(--text-muted)", lineHeight: 1.6, fontSize: 14 }}>
            Create farms, switch active farm from the top bar, and manage team access.
          </p>
          <Link to="/farms" style={{ display: "inline-block", marginTop: 12 }}>
            <Button variant="secondary">Manage Farms</Button>
          </Link>
        </Card>

        <Card>
          <h3 style={{ marginTop: 0 }}>Session</h3>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Sign out of HarvestWise on this device.</p>
          <Button variant="danger" onClick={logout} style={{ marginTop: 12 }}>
            Sign Out
          </Button>
        </Card>
      </div>
    </div>
  );
}
