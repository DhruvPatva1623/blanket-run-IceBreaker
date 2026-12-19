import { useEffect, useState } from "react";
import type { AuthUser } from "aws-amplify/auth";
import { createProfile, loadProfile, type Profile, type Role } from "../lib/role";
import { Shell } from "./Shell";
import { RolePicker } from "./RolePicker";
import { Notice } from "./Notice";
import { PointScreen } from "../screens/PointScreen";
import { ShelterScreen } from "../screens/ShelterScreen";
import { VolunteerScreen } from "../screens/VolunteerScreen";
import { DonorScreen } from "../screens/DonorScreen";
import { CoordinatorScreen } from "../screens/CoordinatorScreen";

type RoleGateProps = { user?: AuthUser; signOut?: () => void };

export function RoleGate({ user, signOut }: RoleGateProps) {
  const userId = user?.userId ?? "";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    loadProfile(userId)
      .then(setProfile)
      .catch(() => setError("Could not load your profile. Refresh to try again."))
      .finally(() => setLoading(false));
  }, [userId]);

  async function pick(role: Role, displayName: string) {
    setSaving(true);
    setError(null);
    try {
      setProfile(await createProfile(userId, role, displayName));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your role.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center paper-weave">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          Loading your board…
        </p>
      </div>
    );
  }
  if (!profile?.role) {
    return (
      <RolePicker
        onPick={pick}
        onSignOut={signOut}
        busy={saving}
        error={error}
        defaultName={user?.signInDetails?.loginId?.split("@")[0] ?? ""}
      />
    );
  }

  const role = profile.role as Role;
  return (
    <Shell role={role} name={profile.displayName} onSignOut={signOut}>
      {error && <Notice text={error} tone="error" onDismiss={() => setError(null)} />}
      {role === "POINT" && <PointScreen userId={userId} displayName={profile.displayName} />}
      {role === "SHELTER" && <ShelterScreen userId={userId} displayName={profile.displayName} />}
      {role === "VOLUNTEER" && <VolunteerScreen userId={userId} />}
      {role === "DONOR" && <DonorScreen userId={userId} displayName={profile.displayName} />}
      {role === "COORDINATOR" && <CoordinatorScreen />}
    </Shell>
  );
}
