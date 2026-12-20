
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  FolderKanban,
  CheckSquare,
  X,
  UserRound,
  Settings,
  LogOut,
  Save,
} from "lucide-react";
import api from "../api/axios";

const getSavedProfile = () => {
  try {
    const saved = localStorage.getItem("taskflow-profile");
    return saved
      ? JSON.parse(saved)
      : { name: "My Account", email: "" };
  } catch {
    return { name: "My Account", email: "" };
  }
};

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(getSavedProfile);
  const [editProfile, setEditProfile] = useState(profile);
  const [profileMessage, setProfileMessage] = useState("");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);

  useEffect(() => {
    setSearch("");
    setShowSearch(false);
    setResults([]);
  }, [location.pathname]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!search.trim()) {
        setResults([]);
        return;
      }

      try {
        const [projectResponse, taskResponse] = await Promise.all([
          api.get("/projects"),
          api.get("/tasks"),
        ]);

        const projects = projectResponse.data.data || [];
        const tasks = taskResponse.data.data || [];
        const query = search.toLowerCase();

        const matchingProjects = projects
          .filter((project) => project.name?.toLowerCase().includes(query))
          .map((project) => ({
            id: project._id,
            title: project.name,
            type: "Project",
            icon: FolderKanban,
            path: "/projects",
          }));

        const matchingTasks = tasks
          .filter((task) => task.title?.toLowerCase().includes(query))
          .map((task) => ({
            id: task._id,
            title: task.title,
            type: "Task",
            icon: CheckSquare,
            path: "/tasks",
          }));

        setResults([...matchingProjects, ...matchingTasks].slice(0, 7));
        setShowSearch(true);
        setError("");
      } catch {
        setError("Unable to search right now.");
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await api.get("/dashboard/stats");
        setStats(response.data.data);
      } catch {
        setStats(null);
      }
    }

    loadStats();
  }, [location.pathname]);

  useEffect(() => {
    function handleClick(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearch(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const notificationCount =
    Number(stats?.pendingTasks || 0) +
    Number(stats?.highPriorityTasks || 0);

  const openProfile = () => {
    setEditProfile({ ...profile });
    setProfileMessage("");
    setShowAccountMenu(false);
    setShowProfile(true);
  };

  const saveProfile = (event) => {
    event.preventDefault();

    const updatedProfile = {
      name: editProfile.name.trim() || "My Account",
      email: editProfile.email.trim(),
    };

    localStorage.setItem("taskflow-profile", JSON.stringify(updatedProfile));
    setProfile(updatedProfile);
    setProfileMessage("Profile saved in this browser.");
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-8">
        <div className="relative w-full max-w-md" ref={searchRef}>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-50">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onFocus={() => search && setShowSearch(true)}
              placeholder="Search projects and tasks..."
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setResults([]);
                }}
                aria-label="Clear search"
              >
                <X size={16} className="text-slate-400" />
              </button>
            )}

            <span className="hidden rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-400 sm:inline">
              SEARCH
            </span>
          </div>

          {showSearch && search && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              {error ? (
                <p className="p-4 text-sm text-red-500">{error}</p>
              ) : results.length ? (
                results.map((result) => {
                  const Icon = result.icon;
                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      onClick={() => {
                        navigate(result.path);
                        setShowSearch(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-slate-50"
                    >
                      <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                        <Icon size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {result.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {result.type}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="p-4 text-sm text-slate-400">
                  No matching results.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="ml-4 flex shrink-0 items-center gap-3">
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications((value) => !value);
                setShowAccountMenu(false);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell size={19} />
              {notificationCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                  {Math.min(notificationCount, 99)}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full z-50 mt-3 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">Notifications</h3>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X size={17} />
                  </button>
                </div>

                {stats ? (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-amber-50 p-3">
                      <p className="text-sm font-semibold text-amber-800">
                        {stats.pendingTasks || 0} pending tasks
                      </p>
                      <p className="mt-1 text-xs text-amber-600">
                        Tasks awaiting completion
                      </p>
                    </div>
                    <div className="rounded-xl bg-rose-50 p-3">
                      <p className="text-sm font-semibold text-rose-800">
                        {stats.highPriorityTasks || 0} high-priority tasks
                      </p>
                      <p className="mt-1 text-xs text-rose-600">
                        Tasks requiring attention
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Notification information is unavailable.
                  </p>
                )}

                <button
                  onClick={() => {
                    setShowNotifications(false);
                    navigate("/tasks");
                  }}
                  className="mt-3 w-full rounded-xl bg-indigo-50 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  View tasks
                </button>
              </div>
            )}
          </div>

          <div className="relative border-l border-slate-200 pl-4">
            <button
              type="button"
              onClick={() => {
                setShowAccountMenu((value) => !value);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1.5 text-left transition hover:bg-slate-50"
              aria-expanded={showAccountMenu}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {(profile.name || "Y").charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="max-w-[140px] truncate text-sm font-bold text-slate-800">
                  {profile.name}
                </p>
                <p className="text-xs text-slate-400">Workspace member</p>
              </div>
              <ChevronDown
                size={15}
                className={`text-slate-400 transition ${
                  showAccountMenu ? "rotate-180" : ""
                }`}
              />
            </button>

            {showAccountMenu && (
              <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-3">
                  <p className="text-sm font-bold text-slate-800">
                    {profile.name}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-400">
                    {profile.email || "No email added"}
                  </p>
                </div>

                <button
                  onClick={openProfile}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                >
                  <UserRound size={17} />
                  My Profile
                </button>

                <button
                  onClick={() => {
                    setShowAccountMenu(false);
                    navigate("/dashboard");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                >
                  <Settings size={17} />
                  Workspace
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  onClick={() => {
                    setShowAccountMenu(false);
                    openProfile();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  <LogOut size={17} />
                  Account options
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showProfile && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowProfile(false);
              setProfileMessage("");
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  My Account
                </h2>
                <p className="text-xs text-slate-400">
                  Manage your profile information
                </p>
              </div>
              <button
                onClick={() => {
                  setShowProfile(false);
                  setProfileMessage("");
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close profile"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveProfile} className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                  {(editProfile.name || "Y").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-slate-800">
                    {editProfile.name || "My Account"}
                  </p>
                  <p className="text-xs text-slate-400">Workspace member</p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Display name
                </label>
                <input
                  type="text"
                  value={editProfile.name}
                  onChange={(event) =>
                    setEditProfile((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address
                </label>
                <input
                  type="email"
                  value={editProfile.email}
                  onChange={(event) =>
                    setEditProfile((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              {profileMessage && (
                <p className="text-sm font-medium text-emerald-600">
                  {profileMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfile(false);
                    setProfileMessage("");
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Save size={16} />
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
