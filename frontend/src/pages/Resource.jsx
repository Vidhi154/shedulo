
import { useCallback, useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import ResourceCard from "../components/resources/ResourceCard";
import { useAuth } from "../context/useAuth";
import {
  createResource,
  getResources,
  updateResource,
  deleteResource,
} from "../services/resourceServices";

const categories = [
  "Meeting Room",
  "Conference Room",
  "Study Room",
  "Equipment",
  "Sports Facility",
  "Other",
];

const emptyForm = {
  name: "",
  description: "",
  category: categories[0],
  location: "",
  capacity: "",
  amenities: "",
  image: "",
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export default function Resources() {
  const { user } = useAuth();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [formError, setFormError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingResourceId, setDeletingResourceId] = useState(null);
  const [togglingResourceId, setTogglingResourceId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingResourceId, setEditingResourceId] = useState(null);

  const isAdmin = user?.roles?.includes("admin");

  // Fetch all resources
  const fetchResources = useCallback(async () => {
    try {
      const response = await getResources();
      setResources(response.resources || []);
      setFetchError("");
    } catch (error) {
      setFetchError(
        getErrorMessage(error, "Failed to load resources.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // Open form with existing resource details
  const handleEdit = (resource) => {
    setEditingResourceId(resource._id);

    setForm({
      name: resource.name || "",
      description: resource.description || "",
      category: resource.category || categories[0],
      location: resource.location || "",
      capacity: String(resource.capacity ?? ""),
      amenities: (resource.amenities || []).join(", "),
      image: resource.image || "",
    });

    setFormError("");
    setIsFormOpen(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingResourceId(null);
    setForm(emptyForm);
    setFormError("");
  };

  
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
      setFormError("Capacity must be a positive whole number.");
      return;
    }

    setIsSaving(true);

    try {
      const resourceData = {
        ...form,
        capacity: Number(form.capacity),
        amenities: form.amenities
          .split(",")
          .map((amenity) => amenity.trim())
          .filter(Boolean),
      };

      if (editingResourceId) {
        await updateResource(editingResourceId, resourceData);
      } else {
        await createResource(resourceData);
      }

      closeForm();
      setLoading(true);
      await fetchResources();
    } catch (error) {
      setFormError(
        getErrorMessage(error, "Failed to save resource.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Delete resource
  const handleDelete = async (resource) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resource.name}"?`
    );

    if (!confirmed) return;

    setDeletingResourceId(resource._id);

    try {
      await deleteResource(resource._id);
      await fetchResources();
    } catch (error) {
      setFetchError(
        getErrorMessage(error, "Failed to delete resource.")
      );
    } finally {
      setDeletingResourceId(null);
    }
  };

  const handleToggleActive = async (resource) => {
    const nextIsActive = !resource.isActive;
    if (
      !nextIsActive &&
      !window.confirm(
        `Deactivate "${resource.name}"? It will be unavailable for new bookings, but existing bookings will remain unchanged.`
      )
    ) {
      return;
    }

    setTogglingResourceId(resource._id);
    setFetchError("");

    try {
      await updateResource(resource._id, { isActive: nextIsActive });
      await fetchResources();
    } catch (error) {
      setFetchError(
        getErrorMessage(error, `Failed to ${nextIsActive ? "activate" : "deactivate"} resource.`)
      );
    } finally {
      setTogglingResourceId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-6">

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-white">
              Resources
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              Explore and manage your available resources.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                if (isFormOpen) {
                  closeForm();
                } else {
                  setEditingResourceId(null);
                  setForm(emptyForm);
                  setFormError("");
                  setIsFormOpen(true);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              {isFormOpen ? <X size={18} /> : <Plus size={18} />}
              {isFormOpen ? "Cancel" : "Add resource"}
            </button>
          )}
        </div>

        {/* Add / Edit Resource Form */}
        {isAdmin && isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
          >
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">
                {editingResourceId ? "Edit resource" : "Create a resource"}
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                Add the details people need to find and book it.
              </p>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-lg border border-red-900/70 bg-red-950/40 p-3 text-sm text-red-300"
              >
                {formError}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">

              <label className="space-y-2 text-sm text-zinc-300">
                <span>Name</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                />
              </label>

              <label className="space-y-2 text-sm text-zinc-300">
                <span>Category</span>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm text-zinc-300">
                <span>Location</span>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                />
              </label>

              <label className="space-y-2 text-sm text-zinc-300">
                <span>Capacity</span>
                <input
                  name="capacity"
                  type="number"
                  min="1"
                  step="1"
                  value={form.capacity}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                />
              </label>

              <label className="space-y-2 text-sm text-zinc-300 sm:col-span-2">
                <span>Description</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  maxLength={500}
                  rows={3}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                />
              </label>

              <label className="space-y-2 text-sm text-zinc-300">
                <span>
                  Amenities <span className="text-zinc-500">(comma-separated)</span>
                </span>
                <input
                  name="amenities"
                  value={form.amenities}
                  onChange={handleChange}
                  placeholder="Wi-Fi, projector"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                />
              </label>

              <label className="space-y-2 text-sm text-zinc-300">
                <span>
                  Image URL <span className="text-zinc-500">(optional)</span>
                </span>
                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none focus:border-rose-700"
                />
              </label>

            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? editingResourceId ? "Updating..." : "Saving..."
                : editingResourceId ? "Update resource" : "Save resource"}
            </button>
          </form>
        )}

        {/* Normal User Message */}
        {!isAdmin && (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-400">
            Only administrators can add resources. Contact an administrator if you need access.
          </p>
        )}

        {/* Fetch Errors */}
        {fetchError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-900/70 bg-red-950/40 p-4 text-sm text-red-300"
          >
            <span>{fetchError}</span>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                fetchResources();
              }}
              className="font-semibold text-red-200 underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <p className="text-zinc-400">Loading resources...</p>
        )}

        {/* Empty State */}
        {!loading && !fetchError && resources.length === 0 && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <p className="text-zinc-300">No resources found.</p>

            {isAdmin && (
              <p className="mt-2 text-sm text-zinc-500">
                Add one to get started.
              </p>
            )}
          </div>
        )}

        {/* Resource Cards */}
        {!loading && !fetchError && resources.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {resources.map((resource) => (
              <ResourceCard
                key={resource._id}
                resource={resource}
                isAdmin={isAdmin}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleActive={handleToggleActive}
                isToggling={togglingResourceId === resource._id}
                isDeleting={deletingResourceId === resource._id}
              />
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
