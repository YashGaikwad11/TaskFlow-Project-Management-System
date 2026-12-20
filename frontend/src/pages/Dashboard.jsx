
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  CalendarDays,
  Activity,
  ListTodo,
} from "lucide-react";
import api from "../api/axios";

const getArray = (response) =>
  Array.isArray(response?.data?.data) ? response.data.data : [];

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="saas-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value ?? 0}
          </h3>
          <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function statusStyle(status) {
  const value = String(status || "").toLowerCase();

  if (value === "completed") return "bg-emerald-50 text-emerald-700";
  if (value === "in progress") return "bg-blue-50 text-blue-700";
  if (value === "on hold") return "bg-amber-50 text-amber-700";

  return "bg-slate-100 text-slate-600";
}

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [statsResponse, projectsResponse, tasksResponse] =
          await Promise.all([
            api.get("/dashboard/stats"),
            api.get("/projects"),
            api.get("/tasks"),
          ]);

        setStats(statsResponse.data.data || {});
        setProjects(getArray(projectsResponse).slice(0, 5));
        setTasks(getArray(tasksResponse).slice(0, 6));
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Unable to load dashboard data. Please check your backend connection.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const totalProjects = stats.totalProjects ?? projects.length;
  const totalTasks = stats.totalTasks ?? tasks.length;
  const completedTasks =
    stats.completedTasks ??
    tasks.filter((task) => task.status === "Completed").length;
  const pendingTasks =
    stats.pendingTasks ??
    tasks.filter((task) => task.status === "Pending").length;
  const highPriorityTasks =
    stats.highPriorityTasks ??
    tasks.filter((task) => task.priority === "High").length;

  const completion = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-12 w-64 rounded-xl bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-36 rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-7">
      <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600">
            <Activity size={14} />
            Workspace overview
          </div>
          <h1 className="saas-page-title">Good to see you again!</h1>
          <p className="saas-page-subtitle">
            Here's what's happening with your projects and tasks.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/projects" className="saas-button-secondary">
            <FolderKanban size={17} />
            Projects
          </Link>
          <Link to="/tasks" className="saas-button-primary">
            <Plus size={17} />
            Manage Tasks
          </Link>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={totalProjects}
          subtitle="Projects in your workspace"
          icon={FolderKanban}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          subtitle="Tasks across all projects"
          icon={ListTodo}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          subtitle="Successfully completed"
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          subtitle={`${highPriorityTasks} high-priority tasks`}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="saas-card p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Task completion
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Your overall workspace progress
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">
              {completion}%
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex justify-between text-sm">
              <span className="font-semibold text-slate-700">
                Completion progress
              </span>
              <span className="text-slate-400">
                {completedTasks} of {totalTasks} tasks
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xl font-bold text-slate-900">{totalTasks}</p>
              <p className="mt-1 text-xs text-slate-500">All tasks</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xl font-bold text-emerald-700">
                {completedTasks}
              </p>
              <p className="mt-1 text-xs text-emerald-600">Completed</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-xl font-bold text-amber-700">{pendingTasks}</p>
              <p className="mt-1 text-xs text-amber-600">Pending</p>
            </div>
          </div>
        </div>

        <div className="saas-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Quick overview
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Important workspace information
              </p>
            </div>
            <Activity size={20} className="text-indigo-500" />
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
              <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                <FolderKanban size={19} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">
                  Active workspace projects
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {projects.length} recent projects loaded
                </p>
              </div>
              <ArrowUpRight size={17} className="text-slate-400" />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
              <div className="rounded-lg bg-rose-50 p-2.5 text-rose-600">
                <AlertTriangle size={19} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">
                  High-priority tasks
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {highPriorityTasks} tasks need attention
                </p>
              </div>
              <ArrowUpRight size={17} className="text-slate-400" />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <CalendarDays size={19} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">
                  Task management
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Keep your work organized
                </p>
              </div>
              <ArrowUpRight size={17} className="text-slate-400" />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="saas-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">Recent projects</h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest workspace projects
              </p>
            </div>
            <Link
              to="/projects"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View all
            </Link>
          </div>

          {projects.length ? (
            <div className="divide-y divide-slate-100">
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="flex items-center gap-3 px-5 py-4"
                >
                  <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                    <FolderKanban size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {project.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">
                      {project.description || "No description"}
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${statusStyle(project.status)}`}
                  >
                    {project.status || "Active"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-slate-400">
              No projects available yet.
            </p>
          )}
        </div>

        <div className="saas-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-900">Recent tasks</h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest task activity
              </p>
            </div>
            <Link
              to="/tasks"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View all
            </Link>
          </div>

          {tasks.length ? (
            <div className="divide-y divide-slate-100">
              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center gap-3 px-5 py-4"
                >
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {task.priority || "Medium"} priority
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${statusStyle(task.status)}`}
                  >
                    {task.status || "Pending"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-slate-400">
              No tasks available yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
