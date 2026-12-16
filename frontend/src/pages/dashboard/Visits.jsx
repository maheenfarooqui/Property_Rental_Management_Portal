import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import RequestRow, { NotesDialog } from "../../components/RequestRow.jsx";
import SlotChooser from "../../components/SlotChooser.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Modal, { ConfirmDialog } from "../../components/ui/Modal.jsx";
import Page, { FilterTabs } from "../../components/ui/Page.jsx";
import { EmptyState, FetchState } from "../../components/ui/Feedback.jsx";
import useAction from "../../hooks/useAction.js";
import useFetch from "../../hooks/useFetch.js";
import api from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { VISIT_STATUSES } from "../../lib/constants.js";
import { formatTime, formatVisitDate, visitSlot } from "../../lib/format.js";

// What the owner or agent can send a reply with. Without a status only the reply is saved.
const RESPONSES = {
  Confirmed: { title: "Confirm visit", submitLabel: "Confirm visit", success: "Visit confirmed" },
  Rejected: {
    title: "Reject visit",
    note: "The tenant will see that this visit was rejected. This cannot be undone.",
    submitLabel: "Reject visit",
    success: "Visit rejected",
    variant: "danger",
  },
  reply: { title: "Reply to tenant", submitLabel: "Send reply", success: "Reply sent", replyOnly: true },
};

function ReplyField({ optional, ...props }) {
  return (
    <Field
      label={optional ? "Reply to tenant (optional)" : "Your reply"}
      rows={4}
      maxLength={1000}
      hint="The tenant will see this with the visit."
      {...props}
    />
  );
}

function RespondDialog({ type, visit, onClose, onDone }) {
  const { title, note, submitLabel, success, variant, replyOnly } = RESPONSES[type];
  const { busy, run } = useAction();
  const [reply, setReply] = useState(visit.reply || "");

  const save = async (event) => {
    event.preventDefault();
    const body = replyOnly ? { reply } : { status: type, reply };
    if (await run(() => api.patch(`/visits/${visit._id}/status`, body), success)) onDone();
  };

  return (
    <Modal title={title} onClose={onClose}>
      {note && <p className="mb-6 text-muted">{note}</p>}
      {visit.message && (
        <>
          <p className="text-sm text-muted">{visit.tenant?.name || "The tenant"} wrote</p>
          <p className="mt-1 mb-6 max-h-40 overflow-y-auto break-words whitespace-pre-line">{visit.message}</p>
        </>
      )}
      <form onSubmit={save} className="space-y-5">
        <ReplyField optional={!replyOnly} required={replyOnly} value={reply} onChange={(e) => setReply(e.target.value)} />
        <Button type="submit" variant={variant} busy={busy} disabled={replyOnly && !reply.trim()} className="w-full">
          {submitLabel}
        </Button>
      </form>
    </Modal>
  );
}

function RescheduleDialog({ visit, onClose, onDone }) {
  const { busy, run } = useAction();
  const request = useFetch(`/properties/${visit.property._id}`);
  const [slot, setSlot] = useState({ date: "", time: "" });
  const [reply, setReply] = useState(visit.reply || "");

  const save = async () => {
    const body = { status: "Rescheduled", rescheduledDate: slot.date, rescheduledTime: slot.time, reply };
    if (await run(() => api.patch(`/visits/${visit._id}/status`, body), "Visit rescheduled")) onDone();
  };

  return (
    <Modal title="Reschedule visit" onClose={onClose}>
      <FetchState request={request}>
        {({ property }) =>
          property.visitSlots.length === 0 ? (
            <p>This property has no open visit hours. The owner can add some under My properties, Visit hours.</p>
          ) : (
            <>
              <SlotChooser slots={property.visitSlots} value={slot} onChange={setSlot} />
              <div className="mt-8">
                <ReplyField optional value={reply} onChange={(e) => setReply(e.target.value)} />
              </div>
              <Button busy={busy} disabled={!slot.time} onClick={save} className="mt-8 w-full">
                Reschedule visit
              </Button>
            </>
          )
        }
      </FetchState>
    </Modal>
  );
}

export default function Visits() {
  const { user } = useAuth();
  const { busy, run } = useAction();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "";
  const [dialog, setDialog] = useState(null); // { type, visit }
  const request = useFetch("/visits", { status });
  const isTenant = user.role === "tenant";

  const closeAndReload = () => {
    setDialog(null);
    request.reload();
  };
  const setStatus = async (visit, newStatus) => {
    const done = await run(() => api.patch(`/visits/${visit._id}/status`, { status: newStatus }), `Visit ${newStatus.toLowerCase()}`);
    if (done) closeAndReload();
    else setDialog(null);
  };

  // Offers only the steps the backend accepts for this status and time
  const actionsFor = (visit) => {
    const open = (type) => () => setDialog({ type, visit });
    if (user.role === "admin") return null;
    if (isTenant) {
      return (
        visit.status === "Pending" && (
          <Button small variant="danger" onClick={open("Cancelled")}>
            Cancel request
          </Button>
        )
      );
    }

    const isPast = new Date(visit.visitAt) <= new Date();
    return (
      <>
        {["Pending", "Rescheduled"].includes(visit.status) && !isPast && (
          <Button small onClick={open("Confirmed")}>
            Confirm
          </Button>
        )}
        {["Confirmed", "Rescheduled"].includes(visit.status) && isPast && (
          <Button small busy={busy} onClick={() => setStatus(visit, "Completed")}>
            Mark completed
          </Button>
        )}
        {["Pending", "Confirmed", "Rescheduled"].includes(visit.status) && (
          <>
            <Button small variant="outline" onClick={open("reschedule")}>
              Reschedule
            </Button>
            <Button small variant="danger" onClick={open("Rejected")}>
              Reject
            </Button>
          </>
        )}
        {visit.status !== "Cancelled" && (
          <Button small variant="outline" onClick={open("reply")}>
            {visit.reply ? "Edit reply" : "Reply"}
          </Button>
        )}
        <Button small variant="outline" onClick={open("notes")}>
          {visit.internalNotes ? "Edit note" : "Add note"}
        </Button>
      </>
    );
  };

  return (
    <Page
      title={isTenant ? "My visits" : "Visits"}
      intro={isTenant ? "Replies from the owner or agent show up here." : "Each visit takes one hour. Times are in Pakistan time."}
    >
      <FilterTabs label="Status" options={VISIT_STATUSES} value={status} onChange={(value) => setSearchParams(value ? { status: value } : {})} />
      <FetchState request={request}>
        {({ visits }) =>
          visits.length === 0 ? (
            <EmptyState title="No visits here" action={isTenant && !status && <Button to="/dashboard/browse">Find a property</Button>}>
              {isTenant ? "Open a property and choose one of its visit hours." : "Visit requests from tenants will appear here."}
            </EmptyState>
          ) : (
            <ul>
              {visits.map((visit, index) => {
                const slot = visitSlot(visit);
                return (
                  <RequestRow key={visit._id} index={index} request={visit} actions={actionsFor(visit)}>
                    <p className="mt-3 font-display text-lg text-teal">
                      {formatVisitDate(slot.date)}, {formatTime(slot.time)}
                    </p>
                    {visit.rescheduledDate && (
                      <p className="text-sm text-muted">
                        First requested for {formatVisitDate(visit.preferredDate)}, {formatTime(visit.preferredTime)}
                      </p>
                    )}
                  </RequestRow>
                );
              })}
            </ul>
          )
        }
      </FetchState>

      {dialog?.type === "reschedule" && <RescheduleDialog visit={dialog.visit} onClose={() => setDialog(null)} onDone={closeAndReload} />}
      {dialog?.type === "notes" && <NotesDialog path="/visits" request={dialog.visit} onClose={() => setDialog(null)} onDone={closeAndReload} />}
      {RESPONSES[dialog?.type] && (
        <RespondDialog type={dialog.type} visit={dialog.visit} onClose={() => setDialog(null)} onDone={closeAndReload} />
      )}
      {dialog?.type === "Cancelled" && (
        <ConfirmDialog
          title="Cancel request"
          message="Your visit request will be cancelled. You can request another hour afterwards."
          confirmLabel="Cancel request"
          busy={busy}
          onConfirm={() => setStatus(dialog.visit, "Cancelled")}
          onClose={() => setDialog(null)}
        />
      )}
    </Page>
  );
}
