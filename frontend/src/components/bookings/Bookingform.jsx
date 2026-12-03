
import { useState } from "react";

export default function BookingForm({
  resources,
  onSubmit,
  isSubmitting,
}) {
  const [form, setForm] = useState({
    resource: "",
    date: "",
    startTime: "",
    endTime: "",
    purpose: "",
  });

  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.resource) {
      setError("Please select a resource.");
      return;
    }

    const start = new Date(
      `${form.date}T${form.startTime}`
    );

    const end = new Date(
      `${form.date}T${form.endTime}`
    );

    if (
      !form.date ||
      !form.startTime ||
      !form.endTime ||
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      setError("Please enter a valid date and time.");
      return;
    }

    if (start <= new Date()) {
      setError("Please select a future date and time.");
      return;
    }

    if (start >= end) {
      setError("End time must be after start time.");
      return;
    }

    if (!form.purpose.trim()) {
      setError("Please enter the booking purpose.");
      return;
    }

    try {
      await onSubmit({
        resource: form.resource,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        purpose: form.purpose.trim(),
      });

      setForm({
        resource: "",
        date: "",
        startTime: "",
        endTime: "",
        purpose: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create booking."
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-white">
          Create a booking
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Select a resource and your preferred time slot.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-300"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm text-zinc-300 sm:col-span-2">
          <span>Resource</span>
          <select
            name="resource"
            value={form.resource}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100"
          >
            <option value="">Select a resource</option>
            {resources.map((resource) => (
              <option key={resource._id} value={resource._id}>
                {resource.name} — {resource.location}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm text-zinc-300">
          <span>Date</span>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            min={new Date().toLocaleDateString("en-CA")}
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100"
          />
        </label>

        <label className="space-y-2 text-sm text-zinc-300">
          <span>Start time</span>
          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100"
          />
        </label>

        <label className="space-y-2 text-sm text-zinc-300">
          <span>End time</span>
          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100"
          />
        </label>

        <label className="space-y-2 text-sm text-zinc-300 sm:col-span-2">
          <span>Purpose</span>
          <textarea
            name="purpose"
            value={form.purpose}
            onChange={handleChange}
            maxLength={300}
            rows={3}
            placeholder="Why do you need this resource?"
            required
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || resources.length === 0}
        className="rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Submitting..." : "Request booking"}
      </button>
    </form>
  );
}
