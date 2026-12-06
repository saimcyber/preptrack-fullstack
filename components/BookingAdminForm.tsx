import { updateBookingAdmin } from "@/lib/actions/admin";

interface BookingAdminFormProps {
  booking: { id: string; status: string; interviewerId: string | null };
  interviewers: { id: string; name: string }[];
}

const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

const selectClass =
  "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export default function BookingAdminForm({ booking, interviewers }: BookingAdminFormProps) {
  return (
    <form
      action={updateBookingAdmin.bind(null, booking.id)}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div>
        <label htmlFor={`status-${booking.id}`} className="block text-xs font-medium text-slate-500">
          Status
        </label>
        <select
          id={`status-${booking.id}`}
          name="status"
          defaultValue={booking.status}
          className={`${selectClass} mt-1 w-full`}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`interviewer-${booking.id}`} className="block text-xs font-medium text-slate-500">
          Interviewer
        </label>
        <select
          id={`interviewer-${booking.id}`}
          name="interviewerId"
          defaultValue={booking.interviewerId ?? ""}
          className={`${selectClass} mt-1 w-full`}
        >
          <option value="">Not assigned</option>
          {interviewers.map((interviewer) => (
            <option key={interviewer.id} value={interviewer.id}>
              {interviewer.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        Save
      </button>
    </form>
  );
}
