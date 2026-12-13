import React, { useState, useEffect } from "react";

const Settings = () => {
  const [settingsData, setSettingsData] = useState(() => {
    const saved = localStorage.getItem("koda_settings_profile");
    return saved
      ? JSON.parse(saved)
      : {
          fullName: "Admin User",
          username: "admin",
          email: "admin@kodastore.com",
          phone: "+20 100 000 0000",
          role: "Admin",
          bio: "Managing Koda Store dashboard preferences and profile.",
          themeMode: "dark",
          apiKey: "koda_live_98a7f6e5d4c3b2a1",
          apiBaseUrl: "https://e-commerce-api-3wara.vercel.app/",
          orderAlerts: true,
          compactSidebar: false,
        };
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [statusMessage, setStatusMessage] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    localStorage.setItem("koda_settings_profile", JSON.stringify(settingsData));
  }, [settingsData]);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettingsData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem("koda_settings_profile", JSON.stringify(settingsData));
    setStatusMessage("Settings & profile saved locally!");
    setTimeout(() => setStatusMessage(""), 3000);
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (!passwords.newPassword || passwords.newPassword !== passwords.confirmPassword) {
      setStatusMessage("New password and confirm password must match.");
      setTimeout(() => setStatusMessage(""), 3000);
      return;
    }
    setPasswords({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setStatusMessage("Password updated (static preview).");
    setTimeout(() => setStatusMessage(""), 3000);
  };

  const isDark = settingsData.themeMode === "dark";

  return (
    <div
      className={`min-h-screen py-6 bg-page text-ink  transition-colors`}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Banner */}
        <div
          className={`rounded-2xl bg-surface  p-6 border border-line `}
        >
          <p className="text-xs font-semibold tracking-widest uppercase text-cyan-400">
            SETTINGS
          </p>
          <h1 className="text-2xl font-bold mt-1">Preferences and integrations</h1>
          <p
            className={`text-sm mt-1 text-muted`}
          >
            Theme mode, API credentials, and dashboard preferences are managed here.
          </p>
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div
            className={`rounded-2xl bg-surface  p-6 border border-line h-fit text-center `}
          >
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-3xl font-bold text-white">
              {settingsData.fullName.charAt(0).toUpperCase() || "A"}
            </div>
            <h2 className="text-xl font-bold mt-4">{settingsData.fullName}</h2>
            <p className="text-cyan-400 text-sm">@{settingsData.username}</p>
            <span
              className={`inline-block mt-2 px-3 py-1 text-xs rounded-full border 
               `}
            >
              {settingsData.role}
            </span>
            <p
              className={`text-sm text-muted mt-4 leading-relaxed `}
            >
              {settingsData.bio}
            </p>
          </div>

          {/* Editable Profile + Preferences + API Credentials */}
          <div className="lg:col-span-2 space-y-6">
            <form
              onSubmit={handleSaveSettings}
              className={`rounded-2xl bg-surface border-line p-6 border space-y-5`}
            >
              <h3 className="text-lg font-semibold border-b border-line pb-3">
                Profile & Dashboard Preferences
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text mb-1">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={settingsData.fullName}
                    onChange={handleFieldChange}
                    className={`w-full bg-surface border-line  rounded-xl px-4 py-2.5 text-sm border focus:outline-none focus:border-cyan-400 `}
                  />
                </div>

                <div>
                  <label className="block text-sm text-muted mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={settingsData.username}
                    onChange={handleFieldChange}
                    className={`w-full bg-surface border-line  rounded-xl px-4 py-2.5 text-sm border focus:outline-none focus:border-cyan-400 `}
                  />
                </div>

                <div>
                  <label className="block text-sm text-muted mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={settingsData.email}
                    onChange={handleFieldChange}
                    className={`w-full bg-surface border-line rounded-xl px-4 py-2 ext-sm border focus:outline-none focus:border-cyan-400 `}
                  />
                </div>

                <div>
                  <label className="block text-sm text-muted mb-1">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={settingsData.phone}
                    onChange={handleFieldChange}
                    className={`w-full bg-surface border-line rounded-xl px-4 py-2.5 text-sm border focus:outline-none focus:border-cyan-400 `}
                  />
                </div>

               

            </div>

              

              <div>
                <label className="block text-sm text-muted mb-1">Bio</label>
                <textarea
                  name="bio"
                  rows="3"
                  value={settingsData.bio}
                  onChange={handleFieldChange}
                  className={`w-full rounded-xl px-4 py-2.5 text-sm border focus:outline-none focus:border-cyan-400 `}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-800">
                <div className="flex flex-wrap gap-5">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      name="orderAlerts"
                      checked={settingsData.orderAlerts}
                      onChange={handleFieldChange}
                      className="accent-cyan-500 w-4 h-4"
                    />
                    Order Alerts
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      name="compactSidebar"
                      checked={settingsData.compactSidebar}
                      onChange={handleFieldChange}
                      className="accent-cyan-500 w-4 h-4"
                    />
                    Compact Sidebar
                  </label>
                </div>

                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-600 text-gray-950 font-semibold px-6 py-2.5 rounded-xl text-sm transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;