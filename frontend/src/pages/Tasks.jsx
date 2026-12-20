
import { useEffect, useState } from "react";
import {
  CheckSquare,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  ListFilter,
  CircleDot,
} from "lucide-react";
import api from "../api/axios";

const initialForm = {
  title: "",
  description: "",
  projectId: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "",
};

const priorityStyles = {
  High: "bg-rose-50 text-rose-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-emerald-50 text-emerald-700",
};

const statusStyles = {
  Pending: "bg-slate-100 text-slate-600",
  "In Progress": "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function fetchData() {
    try {
      setLoading(true);
      setError("");

      const [taskResponse, projectResponse] = await Promise.all([
        api.get("/tasks"),
        api.get("/projects"),
      ]);

      setTasks(
        Array.isArray(taskResponse.data.data)
          ? taskResponse.data.data
          : []
      );

      setProjects(
        Array.isArray(projectResponse.data.data)
          ? projectResponse.data.data
          : []
      );
    } catch (err) {
      console.error(err);
      setError("Unable to load tasks. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function openCreateModal() {
    setEditingTask(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);

    setForm({
      title: task.title || "",
      description: task.description || "",
      projectId:
        typeof task.projectId === "object"
          ? task.projectId?._id || ""
          : task.projectId || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : "",
    });

    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!form.projectId) {
      setError("Please select a project for this task.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
      };

      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post("/tasks", payload);
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingTask(null);
      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      await fetchData();
    } catch (err) {
      console.error(err);
      window.alert(err.response?.data?.message || "Unable to delete task.");
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const query = search.toLowerCase();

    const projectName =
      typeof task.projectId === "object"
        ? task.projectId?.name || ""
        : projects.find((project) => project._id === task.projectId)?.name || "";

    const matchesSearch =
      task.title?.toLowerCase().includes(query) ||
      task.description?.toLowerCase().includes(query) ||
      projectName.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingCount = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const highPriorityCount = tasks.filter(
    (task) => task.priority === "High"
  ).length;

  function getProjectName(task) {
    if (typeof task.projectId === "object") {
      return task.projectId?.name || "Unknown project";
    }

    return (
      projects.find((project) => project._id === task.projectId)?.name ||
      "Unknown project"
    );
  }

  return (
    <div className="animate-fade-up space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600">
            <CheckSquare size={14} />
            Work management
          </div>
          <h1 className="saas-page-title">Tasks</h1>
          <p className="saas-page-subtitle">
            Track progress, prioritize work, and stay on top of deadlines.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          disabled={projects.length === 0}
          className="saas-button-primary"
          title={
            projects.length === 0
              ? "Create a project before adding tasks"
              : "Create task"
          }
        >
          <Plus size={18} />
          Create Task
        </button>
      </section>

      {error && !modalOpen && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {projects.length === 0 && !loading && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Create a project first. Tasks must be associated with a project.
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Tasks",
            value: tasks.length,
            color: "text-indigo-600",
            icon: CheckSquare,
          },
          {
            label: "Pending",
            value: pendingCount,
            color: "text-slate-600",
            icon: CircleDot,
          },
          {
            label: "In Progress",
            value: inProgressCount,
            color: "text-blue-600",
            icon: ListFilter,
          },
          {
            label: "Completed",
            value: completedCount,
            color: "text-emerald-600",
            icon: CheckSquare,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="saas-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>
                <Icon size={19} className={item.color} />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      <section className="saas-card overflow-hidden">
        <div className="space-y-4 border-b border-slate-100 p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-900">All tasks</h2>
              <p className="mt-1 text-xs text-slate-400">
                Showing {filteredTasks.length} of {tasks.length} tasks
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:w-72">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-indigo-400"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-indigo-400"
            >
              <option value="All">All priorities</option>
              <option value="High">High priority</option>
              <option value="Medium">Medium priority</option>
              <option value="Low">Low priority</option>
            </select>

            {(statusFilter !== "All" || priorityFilter !== "All" || search) && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setPriorityFilter("All");
                }}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-500">
              <CheckSquare size={30} />
            </div>
            <h3 className="mt-4 font-bold text-slate-800">
              {tasks.length ? "No matching tasks" : "No tasks yet"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-400">
              {tasks.length
                ? "Try changing your search or filters."
                : "Create a task to start tracking your work."}
            </p>
            {!tasks.length && projects.length > 0 && (
              <button
                onClick={openCreateModal}
                className="saas-button-primary mt-5"
              >
                <Plus size={17} />
                Create Task
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Task</th>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Due date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <tr
                    key={task._id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="max-w-xs px-6 py-4">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {task.title}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {task.description || "No description"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {getProjectName(task)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          priorityStyles[task.priority] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {task.priority || "Medium"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[task.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {task.status || "Pending"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "Not set"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(task)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit task"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(task)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete task"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl animate-fade-up rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingTask ? "Edit task" : "Create new task"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Add the details to organize your work.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Task title <span className="text-rose-500">*</span>
                </label>
                <input
                  className="saas-input"
                  placeholder="Enter task title"
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  className="saas-input min-h-24 resize-y"
                  placeholder="Describe the task..."
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project <span className="text-rose-500">*</span>
                </label>
                <select
                  className="saas-input"
                  value={form.projectId}
                  onChange={(event) =>
                    setForm({ ...form, projectId: event.target.value })
                  }
                  required
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Priority
                  </label>
                  <select
                    className="saas-input"
                    value={form.priority}
                    onChange={(event) =>
                      setForm({ ...form, priority: event.target.value })
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    className="saas-input"
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Due date
                </label>
                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    className="saas-input pl-11"
                    value={form.dueDate}
                    onChange={(event) =>
                      setForm({ ...form, dueDate: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="saas-button-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="saas-button-primary"
                >
                  {saving
                    ? "Saving..."
                    : editingTask
                      ? "Update Task"
                      : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
