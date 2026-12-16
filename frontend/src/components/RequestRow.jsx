// One inquiry or visit request: the property, the tenant, and whatever the page adds
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import PropertyImage from "./PropertyImage.jsx";
import Button from "./ui/Button.jsx";
import Field from "./ui/Field.jsx";
import Modal from "./ui/Modal.jsx";
import StatusBadge from "./ui/StatusBadge.jsx";
import useAction from "../hooks/useAction.js";
import api from "../api/client.js";
import { formatMoment } from "../lib/format.js";

export default function RequestRow({ request, index, children, actions }) {
  const { property, tenant, message, reply, repliedBy, repliedAt, internalNotes, status, createdAt } = request;
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 6) * 0.05 }}
      className="grid gap-5 border-b border-line py-7 sm:grid-cols-[9rem_1fr]"
    >
      <span className="hidden sm:block">
        <PropertyImage property={property} width={320} className="aspect-[4/3] w-full" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl">
              <Link to={`/dashboard/properties/${property?._id}`} className="hover:underline">
                {property?.title}
              </Link>
            </h2>
            <p className="text-sm text-muted">
              {property?.location}. Sent {formatMoment(createdAt)}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>
        {children}
        {message && <p className="mt-3 max-w-prose break-words whitespace-pre-line">{message}</p>}
        {tenant?.name && (
          <p className="mt-3 break-words">
            <span className="text-muted">From </span>
            <span className="font-semibold">{tenant.name}</span>
            <span className="text-muted">, {[tenant.email, tenant.phone].filter(Boolean).join(", ")}</span>
          </p>
        )}
        {reply && (
          <div className="mt-4 max-w-prose bg-paper px-4 py-3">
            <p className="text-sm text-muted">
              Answer from {repliedBy?.name || "the owner or agent"}, {formatMoment(repliedAt)}
            </p>
            <p className="mt-1 break-words whitespace-pre-line">{reply}</p>
          </div>
        )}
        {internalNotes && (
          <p className="mt-3 max-w-prose bg-sand px-4 py-3 break-words whitespace-pre-line text-muted">
            <span className="font-semibold">Internal note: </span>
            {internalNotes}
          </p>
        )}
        {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </motion.li>
  );
}

// path: "/visits" or "/inquiries"
export function NotesDialog({ path, request, onClose, onDone }) {
  const { busy, run } = useAction();
  const [notes, setNotes] = useState(request.internalNotes || "");
  const save = async (event) => {
    event.preventDefault();
    if (await run(() => api.patch(`${path}/${request._id}/status`, { internalNotes: notes }), "Note saved")) onDone();
  };
  return (
    <Modal title="Internal note" onClose={onClose}>
      <form onSubmit={save} className="space-y-5">
        <Field label="Note" rows={5} maxLength={1000} hint="The tenant cannot see this." value={notes} onChange={(e) => setNotes(e.target.value)} />
        <Button type="submit" busy={busy} className="w-full">
          Save note
        </Button>
      </form>
    </Modal>
  );
}
