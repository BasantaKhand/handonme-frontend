"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";

const NOTIF_TYPES = [
  { key: "new_message", label: "New messages" },
  { key: "meetup_proposed", label: "Meetup proposals" },
  { key: "exchange_complete", label: "Exchange completed" },
  { key: "new_review", label: "New reviews" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { user, getMe, logout } = useAuthStore();

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setName(user?.name ?? "");
    setLocation(user?.location ?? "");
  }, [user]);

  // Notification preferences persist client-side (no backend endpoint yet).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("notif_prefs") || "{}");
      setPrefs(saved);
    } catch {
      setPrefs({});
    }
  }, []);

  const savePrefs = (key: string, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    localStorage.setItem("notif_prefs", JSON.stringify(next));
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/users/profile", { name: name.trim(), location: location.trim() });
      await getMe();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = () => {
    if (!window.confirm("Delete your account? This cannot be undone.")) return;
    // No backend endpoint yet — log out locally and inform the user.
    toast("Account deletion isn't enabled yet. Logging you out.", { icon: "⚠️" });
    logout();
    router.push("/");
  };

  const field =
    "w-full rounded-lg border border-mint-dark px-3 py-2.5 text-sm text-dark focus:border-forest focus:outline-none";

  return (
    <>
      <div className="font-display text-2xl font-extrabold text-dark">Settings</div>
      <p className="mb-7 mt-1 text-sm text-muted">Manage your profile and preferences.</p>

      {/* Edit profile */}
      <form onSubmit={saveProfile} className="mb-6 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
        <div className="font-display mb-4 text-lg font-bold text-dark">Edit Profile</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-mid">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-mid">Location</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className={field} />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>

      {/* Change password (not wired to backend) */}
      <div className="mb-6 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
        <div className="font-display mb-4 text-lg font-bold text-dark">Change Password</div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast("Password change isn't available yet.", { icon: "⚠️" });
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <input type="password" placeholder="Current password" className={field} />
          <input type="password" placeholder="New password" className={field} />
          <button
            type="submit"
            className="col-span-full w-fit rounded-full border-2 border-forest px-5 py-2.5 text-sm font-semibold text-forest hover:bg-mint"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Notification preferences */}
      <div className="mb-6 rounded-[14px] border border-mint-dark bg-white p-6 shadow-card">
        <div className="font-display mb-4 text-lg font-bold text-dark">
          Email Notifications
        </div>
        <div className="space-y-2.5">
          {NOTIF_TYPES.map((t) => (
            <label key={t.key} className="flex items-center justify-between text-sm text-mid">
              {t.label}
              <input
                type="checkbox"
                checked={prefs[t.key] ?? false}
                onChange={(e) => savePrefs(t.key, e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-[14px] border border-red-200 bg-white p-6 shadow-card">
        <div className="font-display mb-1 text-lg font-bold text-red-500">Danger Zone</div>
        <p className="mb-4 text-xs text-muted">
          Deleting your account removes your listings and history.
        </p>
        <button
          type="button"
          onClick={deleteAccount}
          className="rounded-full border-2 border-red-300 px-5 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50"
        >
          Delete Account
        </button>
      </div>
    </>
  );
}
