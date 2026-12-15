
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { SetUser } from "../redux-toolkit/Reducers/AuthSlice";
import { updateUser as updateUserApi } from "../APIS/users.api";
import { getme } from "../APIS/auth.api";

const Settings = () => {
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.auth.userData);

  const [settingsData, setSettingsData] = useState({
    username: "",
    email: "",
    phone: "",
    role: "admin",
    orderAlerts: true,
    compactSidebar: false,
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [statusMessage, setStatusMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  // Get user data from API
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await getme();


        const user =
          response.data.user ||
          response.data.data?.user ||
          response.data.data;

        if (!user?._id) {
          throw new Error("User data was not found in API response");
        }

        dispatch(SetUser(user));
      } catch (error) {
        console.error(
          "LOAD USER ERROR:",
          error.response?.data || error
        );
      } finally {
        setLoadingUser(false);
      }
    };

    loadUser();
  }, [dispatch]);

  // Update form when Redux user data changes
  useEffect(() => {
    if (userData) {
      setSettingsData((prev) => ({
        ...prev,
        username: userData.username || "",
        email: userData.email || "",
        phone: userData.phone || "",
        role: userData.role || "admin",
      }));
    }
  }, [userData]);

  // Load local preferences
  useEffect(() => {
    const saved = localStorage.getItem("koda_settings_profile");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        setSettingsData((prev) => ({
          ...prev,
          orderAlerts: parsed.orderAlerts ?? true,
          compactSidebar: parsed.compactSidebar ?? false,
        }));
      } catch (error) {
        console.error("SETTINGS LOAD ERROR:", error);
      }
    }
  }, []);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettingsData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Save profile to API
  const handleSaveSettings = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!userData?._id) {
      setStatusMessage("Admin information not found.");
      return;
    }

    setSaving(true);
    setStatusMessage("");

    try {
      const payload = {
        username: settingsData.username.trim(),
        email: settingsData.email.trim(),
        phone: settingsData.phone.trim(),
      };

      const updateResponse = await updateUserApi(
        userData._id,
        payload
      );


      // Refresh user data from server after update
      const response = await getme();


      const updatedUser =
        response.data.user ||
        response.data.data?.user ||
        response.data.data;

      if (updatedUser?._id) {
        dispatch(SetUser(updatedUser));
      } else {
        // Keep Redux updated if API does not return user data
        dispatch(SetUser({
          ...userData,
          ...payload,
        }));
      }

      localStorage.setItem(
        "koda_settings_profile",
        JSON.stringify({
          orderAlerts: settingsData.orderAlerts,
          compactSidebar: settingsData.compactSidebar,
        })
      );

      setStatusMessage("Profile updated successfully!");
    } catch (error) {
      console.error(
        "UPDATE PROFILE ERROR:",
        error.response?.data || error
      );

      setStatusMessage(
        error.response?.data?.message ||
        error.message ||
        "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      passwords.newPassword !== passwords.confirmPassword
    ) {
      setStatusMessage("Please check your password fields.");
      return;
    }

    setStatusMessage(
      "Password update endpoint is not connected yet."
    );
  };

  return (
    <div className="min-h-screen py-6 bg-page text-ink transition-colors">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Profile Card */}
        <div className="rounded-2xl bg-surface p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <img
              src={
                userData?.avatar ||
                "https://cdn-icons-png.flaticon.com/512/149/149071.png"
              }
              alt="Admin"
              className="h-16 w-16 rounded-full object-cover"
            />

            <div>
              <h2 className="text-xl font-bold">
                {loadingUser
                  ? "Loading..."
                  : settingsData.username || "Admin User"}
              </h2>

              <p className="text-sm text-muted">
                {settingsData.role}
              </p>

              <p className="text-sm text-muted">
                {settingsData.email}
              </p>
            </div>
          </div>
        </div>

        {/* Profile Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl bg-surface p-6 shadow-sm space-y-6"
        >
          <div>
            <h2 className="text-lg font-semibold">
              Profile Settings
            </h2>

            <p className="text-sm text-muted mt-1">
              Manage your account information.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm mb-2">Username</label>
              <input
                type="text"
                name="username"
                value={settingsData.username}
                onChange={handleFieldChange}
                required
                disabled={loadingUser}
                className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={settingsData.email}
                onChange={handleFieldChange}
                required
                disabled={loadingUser}
                className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Phone</label>
              <input
                type="tel"
                name="phone"
                value={settingsData.phone}
                onChange={handleFieldChange}
                disabled={loadingUser}
                className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Role</label>
              <input
                type="text"
                value={settingsData.role}
                disabled
                className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 opacity-60"
              />
            </div>

          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="orderAlerts"
                checked={settingsData.orderAlerts}
                onChange={handleFieldChange}
                className="h-4 w-4"
              />
              <span className="text-sm">
                Enable order notifications
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="compactSidebar"
                checked={settingsData.compactSidebar}
                onChange={handleFieldChange}
                className="h-4 w-4"
              />
              <span className="text-sm">
                Compact sidebar
              </span>
            </label>
          </div>

          {statusMessage && (
            <p className="text-sm text-indigo-400">
              {statusMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || loadingUser}
            className="rounded-lg bg-indigo-500 px-6 py-3 text-white font-medium transition hover:bg-indigo-600 disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : loadingUser
              ? "Loading..."
              : "Save Changes"}
          </button>
        </form>

        {/* Password Settings */}
        <form
          onSubmit={handlePasswordUpdate}
          className="rounded-2xl bg-surface p-6 shadow-sm space-y-5"
        >
          <div>
            <h2 className="text-lg font-semibold">
              Change Password
            </h2>

            <p className="text-sm text-muted mt-1">
              Update your account password.
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="password"
              placeholder="Current Password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 outline-none"
            />

            <input
              type="password"
              placeholder="New Password"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  newPassword: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 outline-none"
            />

            <input
              type="password"
              placeholder="Confirm New Password"
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-gray-300/20 bg-page px-4 py-3 outline-none"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg border border-indigo-500 px-6 py-3 text-indigo-400 font-medium hover:bg-indigo-500/10"
          >
            Update Password
          </button>
        </form>

      </div>
    </div>
  );
};

export default Settings;
