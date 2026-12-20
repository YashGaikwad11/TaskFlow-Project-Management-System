
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Settings,
  HelpCircle,
  Layers,
  X,
  Bell,
  Mail,
  ChevronDown,
  Save,
} from "lucide-react";

const navigation = [
  {
    label: "Workspace",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { name: "Projects", path: "/projects", icon: FolderKanban },
      { name: "Tasks", path: "/tasks", icon: CheckSquare },
    ],
  },
];

const defaultPreferences = {
  taskNotifications: true,
  projectNotifications: true,
  weeklySummary: false,
};

const faqs = [
  {
    question: "How do I create a project?",
    answer:
      "Open Projects from the sidebar and use the New Project button to create a project. Enter its name and description, then save it.",
  },
  {
    question: "How do I create a task?",
    answer:
      "Open Tasks and select the option to create a new task. Add its title, description, priority, due date and assigned project.",
  },
  {
    question: "How do I update task progress?",
    answer:
      "Open the Tasks page and edit the task status. You can mark it Pending, In Progress or Completed.",
  },
  {
    question: "Why are my dashboard statistics changing?",
    answer:
      "Dashboard statistics are calculated from your projects and tasks. Creating, deleting or updating tasks can change these values.",
  },
];

export default function Sidebar() {
  const [activePanel, setActivePanel] = useState("");
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem("taskflow-preferences");
      return saved
        ? { ...defaultPreferences, ...JSON.parse(saved) }
        : defaultPreferences;
    } catch {
      return defaultPreferences;
    }
  });
  const [savedMessage, setSavedMessage] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const updatePreference = (key) => {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
    setSavedMessage(false);
  };

  const savePreferences = () => {
    localStorage.setItem(
      "taskflow-preferences",
      JSON.stringify(preferences)
    );
    setSavedMessage(true);
  };

  const closePanel = () => {
    setActivePanel("");
    setSavedMessage(false);
  };

  return (
    <>
      <aside className="sticky top-0 flex h-screen w-[250px] shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <Layers size={22} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              TaskFlow
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
              Workspace
            </p>
          </div>
        </div>

        <div className="px-4 pt-7">
          {navigation.map((group) => (
            <div key={group.label} className="mb-7">
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-400">
                {group.label}
              </p>

              <nav className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={19}
                            className={
                              isActive
                                ? "text-indigo-600"
                                : "text-slate-400 group-hover:text-slate-700"
                            }
                          />
                          {item.name}
                          {isActive && (
                            <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        <div className="mt-auto space-y-2 border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => setActivePanel("settings")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              activePanel === "settings"
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            type="button"
            onClick={() => setActivePanel("help")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              activePanel === "help"
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <HelpCircle size={18} />
            Help & Support
          </button>

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              Y
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">
                My Workspace
              </p>
              <p className="text-xs text-slate-400">Personal account</p>
            </div>
          </div>
        </div>
      </aside>

      {activePanel && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePanel();
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  {activePanel === "settings" ? (
                    <Settings size={20} />
                  ) : (
                    <HelpCircle size={20} />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {activePanel === "settings"
                      ? "Workspace Settings"
                      : "Help & Support"}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {activePanel === "settings"
                      ? "Manage your workspace preferences"
                      : "Find answers and learn how to use TaskFlow"}
                  </p>
                </div>
              </div>
              <button
                onClick={closePanel}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close panel"
              >
                <X size={20} />
              </button>
            </div>

            {activePanel === "settings" ? (
              <div className="space-y-5 p-6">
                <div>
                  <h3 className="mb-1 text-sm font-bold text-slate-800">
                    Notification Preferences
                  </h3>
                  <p className="text-xs text-slate-400">
                    Choose which workspace updates you want to enable.
                  </p>
                </div>

                {[
                  {
                    key: "taskNotifications",
                    title: "Task notifications",
                    description: "Updates about task progress and due dates",
                  },
                  {
                    key: "projectNotifications",
                    title: "Project notifications",
                    description: "Updates about your workspace projects",
                  },
                  {
                    key: "weeklySummary",
                    title: "Weekly summary",
                    description: "Enable the weekly activity summary preference",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={preferences[item.key]}
                      onClick={() => updatePreference(item.key)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        preferences[item.key] ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                          preferences[item.key] ? "left-6" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}

                {savedMessage && (
                  <p className="text-sm font-medium text-emerald-600">
                    Preferences saved in this browser.
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={closePanel}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={savePreferences}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    <Save size={16} />
                    Save Preferences
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
                <div>
                  <h3 className="mb-1 text-sm font-bold text-slate-800">
                    Frequently Asked Questions
                  </h3>
                  <p className="text-xs text-slate-400">
                    Quick answers to common TaskFlow questions.
                  </p>
                </div>

                <div className="space-y-2">
                  {faqs.map((faq, index) => (
                    <div
                      key={faq.question}
                      className="overflow-hidden rounded-xl border border-slate-100"
                    >
                      <button
                        onClick={() =>
                          setOpenFaq(openFaq === index ? -1 : index)
                        }
                        className="flex w-full items-center justify-between gap-3 p-4 text-left"
                      >
                        <span className="text-sm font-semibold text-slate-700">
                          {faq.question}
                        </span>
                        <ChevronDown
                          size={17}
                          className={`shrink-0 text-slate-400 transition ${
                            openFaq === index ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {openFaq === index && (
                        <p className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-500">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-indigo-50 p-4">
                  <div className="flex items-center gap-2 text-indigo-700">
                    <Mail size={18} />
                    <p className="text-sm font-bold">Need more help?</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-indigo-700/80">
                    Contact your workspace administrator for account,
                    access or technical support.
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={closePanel}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
