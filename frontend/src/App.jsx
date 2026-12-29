
import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  History,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  UserCircle,
  ChevronDown,
  LogOut,
  Pencil,
  Save
} from "lucide-react";
import { useState, useEffect } from "react";
import Auth from "./components/Auth";
import { getCurrentUser, logoutUser, updateUserProfile } from "./services/auth";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [message, setMessage] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
const [authLoading, setAuthLoading] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [dashboardStats, setDashboardStats] = useState({
    total_scans: 0,
    suspicious_messages: 0,
    high_risk_alerts: 0,
    no_indicators: 0
  });
  const [searchQuery, setSearchQuery] = useState("");
const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedInvestigation, setSelectedInvestigation] = useState(null);
const [isLoadingInvestigation, setIsLoadingInvestigation] = useState(false);
const [investigationError, setInvestigationError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const checkAuthentication = async () => {
      try {
        const user = await getCurrentUser();
        if (isMounted) { const account = user?.user ?? user; setCurrentUser(account); setProfileName(account?.full_name || account?.name || ""); }
      } catch (err) {
        if (isMounted) setCurrentUser(null);
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };
    checkAuthentication();
    return () => { isMounted = false; };
  }, []);

  const handleAuthenticated = (user) => {
    const account = user?.user ?? user;
    setCurrentUser(account);
    setProfileName(account?.full_name || account?.name || "");
    setActivePage("Dashboard");
  };

  const handleSaveProfile = async () => {
   const cleanedName = profileName.trim().replace(/\s+/g, " ");

if (
  cleanedName.length < 2 ||
  cleanedName.length > 80 ||
  !/\p{L}/u.test(cleanedName)
) {   setProfileError("Please enter a valid name between 2 and 80 characters.");
      setProfileSuccess("");
      return;
    }

    setIsSavingProfile(true);
    setProfileError("");
    setProfileSuccess("");

    try {
      const result = await updateUserProfile(cleanedName);
      const updatedUser = result?.user ?? result;
      setCurrentUser((previous) => ({
        ...previous,
        ...updatedUser,
        full_name: updatedUser?.full_name || cleanedName
      }));
      setProfileName(updatedUser?.full_name || cleanedName);
      setProfileSuccess("Your display name has been updated.");
      setIsEditingProfile(false);
    } catch (err) {
      setProfileError(err.message || "Unable to update your profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setCurrentUser(null);
      setProfileOpen(false);
      setAnalysisHistory([]);
      setAnalysisResult(null);
      setMessage("");
      setActivePage("Dashboard");
    }
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/history",
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch analysis history.");
        }

        const data = await response.json();
        setAnalysisHistory(data.history);

      } catch (err) {
        console.error("History loading error:", err);
      }
    };

    if (currentUser) fetchHistory();
  }, [currentUser]);

  // Fetch Dashboard Statistics
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/dashboard/stats",
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard statistics.");
        }

        const data = await response.json();

        setDashboardStats({
          total_scans: data.total_scans,
          suspicious_messages: data.suspicious_messages,
          high_risk_alerts: data.high_risk_alerts,
          no_indicators: data.no_indicators
        });

      } catch (err) {
        console.error("Dashboard stats loading error:", err);
      }
    };

    if (currentUser) fetchDashboardStats();
  }, [currentUser]);

  const handleAnalyze = async () => {
    if (!message.trim()) {
      setError("Please enter a message to analyze.");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setAnalysisResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyze/message",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: message.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail?.[0]?.msg || "Message analysis failed."
        );
      }

      setAnalysisResult(data);

      const historyResponse = await fetch(
        "http://127.0.0.1:8000/history",
        { credentials: "include" }
      );

      if (!historyResponse.ok) {
        throw new Error("Analysis completed, but history could not be refreshed.");
      }

      const historyData = await historyResponse.json();
      setAnalysisHistory(historyData.history);

    } catch (err) {
      setError(
        err.message || "Unable to connect to TrustTrail backend."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

const handleViewInvestigation = async (recordId) => {
  setIsLoadingInvestigation(true);
  setInvestigationError("");
  setSelectedInvestigation(null);

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/history/${recordId}`,
      { credentials: "include" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || "Failed to load investigation details."
      );
    }

    setSelectedInvestigation(data.investigation);
    setActivePage("Investigation Details");

  } catch (err) {
    setInvestigationError(
      err.message || "Unable to load investigation."
    );
  } finally {
    setIsLoadingInvestigation(false);
  }
};

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="text-sm font-medium text-slate-600">Verifying your secure session...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Auth onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">

      {/* Sidebar */}
      <aside
        className={`shrink-0 bg-white border-r border-slate-200 hidden md:block transition-all duration-300 overflow-hidden ${
          sidebarOpen ? "w-80 p-6" : "w-0 p-0 border-r-0"
        }`}
      >

        {/* Official TrustTrail Logo */}
        {/* Sidebar Header */}
        <div className="mb-12 flex items-center gap-3">

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-blue-50 hover:text-blue-600 transition"
          >
            <X size={21} />
          </button>

          <img
            src="/trusttrail-logo.webp"
            alt="TrustTrail - Message Threat Analyzer"
            className="min-w-0 w-full h-auto object-contain"
          />

        </div>

        {/* Navigation */}
        <p className="text-xs font-semibold text-slate-400 uppercase mb-4 tracking-wider">
          Workspace
        </p>

        <nav className="space-y-2">

          <button
            onClick={() => setActivePage("Dashboard")}
            className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition-colors ${
              activePage === "Dashboard"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={() => setActivePage("Analyze Message")}
            className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition-colors ${
              activePage === "Analyze Message"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
            }`}
          >
            <ScanSearch size={19} />
            Analyze Message
          </button>

          <button
            onClick={() => setActivePage("History")}
            className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition-colors ${
              activePage === "History"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
            }`}
          >
            <History size={19} />
            History
          </button>

          <button
            onClick={() => setActivePage("Settings")}
            className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition-colors ${
              activePage === "Settings"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
            }`}
          >
            <Settings size={19} />
            Settings
          </button>

        </nav>

        {/* Sidebar Footer */}
        <div className="mt-16 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={15} className="text-blue-500" />
            Secure Investigation Workspace
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 md:p-10">

        {/* Header */}
        <header className="flex items-center justify-between gap-4 mb-10">

          <div className="flex min-w-0 items-center gap-4">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-blue-50 hover:text-blue-600"
              >
                <Menu size={22} />
              </button>
            )}

            <div className="min-w-0">
              <p className="text-sm font-medium text-blue-600 mb-2">
                TRUSTTRAIL WORKSPACE
              </p>

<h2 className="text-2xl font-bold tracking-tight">
  {activePage === "Dashboard"
    ? "Security Dashboard"
    : activePage === "History"
    ? "Analysis History"
    : activePage}
</h2>

<p className="text-slate-500 mt-1">
  Message Threat Analyzer
</p>

            </div>
          </div>

          <div className="flex shrink-0 items-center gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search investigations"
              aria-expanded={searchOpen}
              className="text-slate-500 hover:text-blue-600 transition-colors"
            >
              <Search size={21} />
            </button>

            <button
              type="button"
              onClick={() => setActivePage("History")}
              aria-label="Notifications"
              title="View investigation alerts"
              className="text-slate-500 hover:text-blue-600 transition-colors"
            >
              <Bell size={21} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-label="Open user profile"
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"
              >
                <UserCircle size={21} className="text-blue-600" />
                <span className="hidden max-w-36 truncate text-sm font-semibold sm:inline">{currentUser.full_name?.trim() || currentUser.name?.trim() || "Your profile"}</span>
                <ChevronDown size={15} className={`transition-transform ${profileOpen ? "rotate-180" : ""}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-4 text-white">
                    <div className="flex items-center gap-3">
                      <UserCircle size={30} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-blue-100">SIGNED-IN ACCOUNT</p>
                        <p className="truncate font-semibold">{currentUser.full_name?.trim() || currentUser.name?.trim() || "Name not set"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3 p-5">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">User ID</p>
                      <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-800">{currentUser.id ?? "Not provided"}</p>
                    </div>
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Email address</p>
                      <p className="mt-1 break-all text-sm text-slate-700">{currentUser.email || "Not provided"}</p>
                    </div>
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Account role</p>
                      <span className="mt-1 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">{currentUser.role || "user"}</span>
                    </div>
                    <div className="border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Display name</p>
                        {!isEditingProfile && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileName(currentUser.full_name || currentUser.name || "");
                              setProfileError("");
                              setProfileSuccess("");
                              setIsEditingProfile(true);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                        )}
                      </div>

                      {isEditingProfile ? (
                        <div className="mt-2 space-y-2">
                          <input
                            type="text"
                            value={profileName}
                            onChange={(event) => setProfileName(event.target.value)}
                            maxLength={80}
                            autoComplete="name"
                            placeholder="Enter your full name"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={handleSaveProfile}
                              disabled={isSavingProfile}
                              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                              <Save size={14} /> {isSavingProfile ? "Saving..." : "Save changes"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsEditingProfile(false);
                                setProfileName(currentUser.full_name || currentUser.name || "");
                                setProfileError("");
                              }}
                              disabled={isSavingProfile}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {currentUser.full_name?.trim() || currentUser.name?.trim() || "Not set"}
                        </p>
                      )}
                      {profileError && <p className="mt-2 text-xs text-red-600">{profileError}</p>}
                      {profileSuccess && <p className="mt-2 text-xs text-emerald-600">{profileSuccess}</p>}
                    </div>
                  </div>
                  <div className="border-t border-slate-100 p-3">
                    <button type="button" onClick={handleLogout} className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50">
                      <LogOut size={17} /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </header>

{searchOpen && (
  <div className="mb-8">
    <div className="relative">
      <Search
        size={19}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search investigation messages..."
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
      />
    </div>
  </div>
)}

        {/* Dashboard Page */}
        {activePage === "Dashboard" && (
          <>

            {/* Security Overview */}
            <section className="mb-8">

              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-800">
                  Security Overview
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  Monitor your message analysis activity.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {/* Total Scans */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500 font-medium">
                      Total Scans
                    </p>
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                      <ScanSearch size={21} />
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold mt-4">
                    {dashboardStats.total_scans}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2">
                    Messages analyzed
                  </p>
                </div>

                {/* Suspicious Messages */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500 font-medium">
                      Suspicious
                    </p>
                    <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                      <Search size={21} />
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold mt-4">
                    {dashboardStats.suspicious_messages}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2">
                    Messages with risk indicators
                  </p>
                </div>

                {/* High Risk Alerts */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500 font-medium">
                      High Risk Alerts
                    </p>
                    <div className="p-2.5 bg-red-50 text-red-600 rounded-xl">
                      <Bell size={21} />
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold mt-4">
                    {dashboardStats.high_risk_alerts}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2">
                    High and critical risk results
                  </p>
                </div>

                {/* No Indicators */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500 font-medium">
                      No Indicators
                    </p>
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                      <ShieldCheck size={21} />
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold mt-4">
                    {dashboardStats.no_indicators}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2">
                    No suspicious indicators detected
                  </p>
                </div>

              </div>
            </section>

            {/* Welcome Card */}
            <section className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">

              <div className="flex items-center gap-3 mb-4">

                <div className="bg-blue-50 p-3 rounded-xl">
                  <ShieldCheck
                    className="text-blue-600"
                    size={30}
                  />
                </div>

                <h3 className="text-xl font-semibold">
                  TrustTrail is ready
                </h3>

              </div>

              <p className="text-slate-500 leading-relaxed">
                Your explainable digital scam detection workspace
                is being prepared.
              </p>

            </section>

            {/* Recent Activity */}
            <section className="mt-8 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Recent Activity
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Your latest message investigation records.
                  </p>
                </div>

                <span className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-2 rounded-lg">
                  Latest Records
                </span>
              </div>

              

<div className="p-6">

  
{analysisHistory.length === 0 ? (
  <div className="py-10 text-center">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
      <History size={27} />
    </div>

    <h4 className="mt-4 font-semibold text-slate-700">
      No investigations yet
    </h4>

    <p className="mt-2 text-sm text-slate-500">
      Start by analyzing your first suspicious message.
    </p>
  </div>
) : (
  (() => {
const filteredActivity = analysisHistory
  .filter((record) => {
    const query = searchQuery.trim().toLowerCase();

    return (
      record.message.toLowerCase().includes(query) ||
      record.risk_level.toLowerCase().includes(query) ||
      (record.detected_rules || []).some((rule) =>
        rule.category.toLowerCase().includes(query)
      )
    );
  })
  .slice(0, 5);


    return filteredActivity.length === 0 ? (
      <div className="py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
          <Search size={27} />
        </div>

        <h4 className="mt-4 font-semibold text-slate-700">
          No matching activity found
        </h4>

        <p className="mt-2 text-sm text-slate-500">
          Try a different keyword to find an investigation.
        </p>
      </div>
    ) : (
      <div className="space-y-4">
        {filteredActivity.map((record) => (
          <div
            key={record.id}
            className="rounded-xl border border-slate-200 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                {new Date(record.analyzed_at).toLocaleString()}
              </span>

              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {record.risk_level}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-700 break-words">
              {record.message}
            </p>

            <div className="mt-3 flex flex-wrap gap-5 text-sm text-slate-600">
              <p>
                Risk Score: <strong>{record.risk_score}/100</strong>
              </p>

              <p>
                Indicators: <strong>{record.total_indicators}</strong>
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  })()
)}
</div>


              </section>

            </>
          )}

          {/* Analyze Message Page */}
          {activePage === "Analyze Message" && (
            <section className="max-w-4xl mx-auto">

              <div className="mb-8">
                <p className="text-sm font-medium text-blue-600 mb-2">
                  THREAT INVESTIGATION
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  Analyze Suspicious Message
                </h2>

                <p className="text-slate-500 mt-2">
                  Paste a suspicious SMS, WhatsApp message or email
                  to identify potential scam indicators.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Message Content
                </label>

                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Paste your suspicious message here..."
                  maxLength={5000}
                  rows={8}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                />

                <div className="flex items-center justify-between mt-3">
                  <p className="text-xs text-slate-400">
                    Maximum 5,000 characters
                  </p>

                  <p className="text-xs text-slate-500">
                    {message.length}/5000
                  </p>
                </div>

                <div className="mt-6 flex justify-end">

                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={!message.trim() || isAnalyzing}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ScanSearch size={18} />
                    {isAnalyzing ? "Analyzing..." : "Analyze Message"}
                  </button>

                </div>

              </div>

              {/* Analysis Error */}
              {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Analysis Result */}
              {analysisResult && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                  <h3 className="text-lg font-bold text-slate-800 mb-4">
                    Analysis Results
                  </h3>

                  <div className="grid grid-cols-2 gap-4 mb-5">

                    <div className="rounded-xl bg-blue-50 p-4">
                      <p className="text-sm text-slate-500">
                        Risk Score
                      </p>
                      <p className="text-3xl font-bold text-blue-700 mt-2">
                        {analysisResult.risk_score}/100
                      </p>
                    </div>

                    <div className="rounded-xl bg-red-50 p-4">
                      <p className="text-sm text-slate-500">
                        Risk Level
                      </p>
                      <p className="text-2xl font-bold text-red-700 mt-3">
                        {analysisResult.risk_level}
                      </p>
                    </div>

                  </div>

                  <p className="text-sm text-slate-600 mb-3">
                    Detected Indicators: {analysisResult.total_indicators}
                  </p>

                  {analysisResult.detected_rules.map((rule) => (
                    <div
                      key={rule.rule_id}
                      className="border-t border-slate-100 py-3"
                    >
                      <p className="font-semibold text-slate-800">
                        {rule.category}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        Matched: {rule.matched_text}
                      </p>
                      <p className="text-sm text-slate-600 mt-1">
                        {rule.reason}
                      </p>
                    </div>
                  ))}

                  <p className="mt-4 text-xs text-slate-400">
                    This is a heuristic risk assessment, not a confirmed scam verdict.
                  </p>

                </div>
              )}

            </section>
          )}

          {/* History Page */}
          {activePage === "History" && (
            <section className="max-w-6xl mx-auto">

              <div className="mb-8">
                <p className="text-sm font-medium text-blue-600 mb-2">
                  INVESTIGATION RECORDS
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  Analysis History
                </h2>

                <p className="text-slate-500 mt-2">
                  Review your previously analyzed messages and their risk assessments.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Investigation Records
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Your analysis activity will appear here.
                    </p>
                  </div>

                  <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-xs font-medium">
                    All Records
                  </div>
                </div>

                
<div className="p-6">

  {analysisHistory.length === 0 ? (
    <div className="py-10 text-center">
      <p className="font-semibold text-slate-700">
        No investigations yet
      </p>
      <p className="text-sm text-slate-500 mt-2">
        Your analyzed messages will appear here.
      </p>
    </div>
  ) : (
    (() => {
    const filteredHistory = analysisHistory.filter((record) => {
  const query = searchQuery.trim().toLowerCase();

  return (
    record.message.toLowerCase().includes(query) ||
    record.risk_level.toLowerCase().includes(query) ||
    (record.detected_rules || []).some((rule) =>
      rule.category.toLowerCase().includes(query)
    )
  );
});

      return filteredHistory.length === 0 ? (
        <div className="py-10 text-center">
          <p className="font-semibold text-slate-700">
            No matching investigations found
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Try searching with a different keyword.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((record) => (
            <div
              key={record.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  {new Date(record.analyzed_at).toLocaleString()}
                </span>

                <span className="text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 px-3 py-1">
                  {record.risk_level}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-700 break-words">
                {record.message}
              </p>

              <div className="mt-3 flex flex-wrap gap-5 text-sm text-slate-600">
                <p>
                  Risk Score: <strong>{record.risk_score}/100</strong>
                </p>
                <p>
                  Indicators: <strong>{record.total_indicators}</strong>
                </p>
              </div>
            </div>
          ))}
        </div>
      );
    })()
  )}

</div>

              </div>

            </section>
          )}

          {/* Settings Page */}
          {activePage === "Settings" && (
            <section className="max-w-4xl mx-auto">

              <div className="mb-8">
                <p className="text-sm font-medium text-blue-600 mb-2">
                  PREFERENCES
                </p>

                <h2 className="text-2xl font-bold text-slate-800">
                  Settings
                </h2>

                <p className="text-slate-500 mt-2">
                  Manage your TrustTrail workspace preferences.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100">

                <div className="p-6">
                  <h3 className="font-semibold text-slate-800">
                    Application Information
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    Project Name: TrustTrail
                  </p>

                  <p className="text-sm text-slate-500 mt-1">
                    Version: 1.0.0
                  </p>
                </div>

                <div className="p-6">
                  <h3 className="font-semibold text-slate-800">
                    Security Preferences
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    Suspicious messages are analyzed using explainable
                    rule-based detection.
                  </p>
                </div>

                <div className="p-6">
                  <h3 className="font-semibold text-slate-800">
                    Data and Privacy
                  </h3>

                  <p className="text-sm text-slate-500 mt-2">
                    Analysis history is stored locally in the application's
                    SQLite database.
                  </p>
                </div>

              </div>

            </section>
          )}

        </main>

      </div>
    );
  }

  export default App;
