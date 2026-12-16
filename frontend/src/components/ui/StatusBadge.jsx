const GOOD = "text-teal bg-seafoam/35";
const WAITING = "text-ochre bg-[#f3dfb4]/60";
const BAD = "text-rust bg-[#efd0c4]/55";
const NEUTRAL = "text-muted bg-sand";

const STYLES = {
  Approved: GOOD,
  Available: GOOD,
  Confirmed: GOOD,
  Contacted: GOOD,
  Active: GOOD,
  Pending: WAITING,
  New: WAITING,
  Rescheduled: WAITING,
  Rejected: BAD,
  Cancelled: BAD,
  Unavailable: BAD,
  Suspended: BAD,
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${STYLES[status] || NEUTRAL}`}>
      {status}
    </span>
  );
}
