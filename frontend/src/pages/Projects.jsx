
import { useEffect, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  MoreHorizontal,
  Layers3,
} from "lucide-react";
import api from "../api/axios";

const initialForm = {
  name: "",
  description: "",
  status: "Active",
};

const statusClasses = {
  Active: "bg-emerald-50 text-emerald-700",
  Completed: "bg-blue-50 text-blue-700",
  "On Hold": "bg-amber-50 text-amber-700",
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function fetchProjects() {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/projects");
      setProjects(
        Array.isArray(response.data.data) ? response.data.data : []
      );
    } catch (err) {
      console.error(err);
      setError("Unable to load projects. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  function openCreateModal() {
    setEditingProject(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  }

  function openEditModal(project) {
    setEditingProject(project);
    setForm({
      name: project.name || "",
      description: project.description || "",
      status: project.status || "Active",
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingProject) {
        await api.put(`/projects/${editingProject._id}`, form);
      } else {
        await api.post("/projects", form);
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingProject(null);
      await fetchProjects();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${project._id}`);
      await fetchProjects();
    } catch (err) {
      console.error(err);
      window.alert(err.response?.data?.message || "Unable to delete project.");
    }
  }

  const filteredProjects = projects.filter((project) => {
    const query = search.toLowerCase();
    return (
      project.name?.toLowerCase().includes(query) ||
      project.description?.toLowerCase().includes(query)
    );
  });

  const activeCount = projects.filter((p) => p.status === "Active").length;
  const completedCount = projects.filter(
    (p) => p.status === "Completed"
  ).length;
  const onHoldCount = projects.filter((p) => p.status === "On Hold").length;

  return (
    <div className="animate-fade-up space-y-7">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600">
            <FolderKanban size={14} />
            Workspace management
          </div>
          <h1 className="saas-page-title">Projects</h1>
          <p className="saas-page-subtitle">
            Organize your work and manage all your projects in one place.
          </p>
        </div>

        <button onClick={openCreateModal} className="saas-button-primary">
          <Plus size={18} />
          Create Project
        </button>
      </section>

      {error && !modalOpen && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Projects", value: projects.length, color: "text-indigo-600", icon: Layers3 },
          { label: "Active Projects", value: activeCount, color: "text-emerald-600", icon: FolderKanban },
          { label: "Completed", value: completedCount, color: "text-blue-600", icon: FolderKanban },
          { label: "On Hold", value: onHoldCount, color: "text-amber-600", icon: FolderKanban },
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
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">All projects</h2>
            <p className="mt-1 text-xs text-slate-400">
              {filteredProjects.length} projects found
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:w-72">
            <Search size={17} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-500">
              <FolderKanban size={30} />
            </div>
            <h3 className="mt-4 font-bold text-slate-800">
              {search ? "No matching projects" : "No projects yet"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-400">
              {search
                ? "Try searching with another project name."
                : "Create your first project to start organizing your work."}
            </p>
            {!search && (
              <button
                onClick={openCreateModal}
                className="saas-button-primary mt-5"
              >
                <Plus size={17} />
                Create Project
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => (
                  <tr key={project._id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                          <FolderKanban size={18} />
                        </div>
                        <span className="font-semibold text-slate-800">
                          {project.name}
                        </span>
                      </div>
                    </td>
                    <td className="max-w-xs truncate px-6 py-4 text-sm text-slate-500">
                      {project.description || "No description"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          statusClasses[project.status] || "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {project.status || "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(project)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit project"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(project)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete project"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg animate-fade-up rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingProject ? "Edit project" : "Create new project"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Enter your project information below.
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
                  Project name <span className="text-rose-500">*</span>
                </label>
                <input
                  className="saas-input"
                  placeholder="Enter project name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  className="saas-input min-h-28 resize-y"
                  placeholder="Describe your project..."
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project status
                </label>
                <select
                  className="saas-input"
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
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
                  {saving ? "Saving..." : editingProject ? "Update Project" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
