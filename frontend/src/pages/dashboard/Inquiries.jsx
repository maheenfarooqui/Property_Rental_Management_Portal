import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import RequestRow, { NotesDialog } from "../../components/RequestRow.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Modal, { ConfirmDialog } from "../../components/ui/Modal.jsx";
import Page, { FilterTabs } from "../../components/ui/Page.jsx";
import { EmptyState, FetchState } from "../../components/ui/Feedback.jsx";
import useAction from "../../hooks/useAction.js";
import useFetch from "../../hooks/useFetch.js";
import api from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { INQUIRY_STATUSES } from "../../lib/constants.js";

function AnswerDialog({ inquiry, onClose, onDone }) {
  const { busy, run } = useAction();
  const [reply, setReply] = useState(inquiry.reply || "");
  const save = async (event) => {
    event.preventDefault();
    if (await run(() => api.patch(`/inquiries/${inquiry._id}/status`, { reply }), "Answer sent")) onDone();
  };
  return (
    <Modal title="Answer inquiry" onClose={onClose}>
      <p className="text-sm text-muted">{inquiry.tenant?.name} asked</p>
      <p className="mt-1 mb-6 max-h-40 overflow-y-auto break-words whitespace-pre-line">{inquiry.message}</p>
      <form onSubmit={save} className="space-y-5">
        <Field label="Your answer" rows={5} required maxLength={1000} value={reply} onChange={(e) => setReply(e.target.value)} />
        <Button type="submit" busy={busy} disabled={!reply.trim()} className="w-full">
          Send answer
        </Button>
      </form>
    </Modal>
  );
}

export default function Inquiries() {
  const { user } = useAuth();
  const { busy, run } = useAction();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "";
  const [dialog, setDialog] = useState(null); // { type, inquiry }
  const request = useFetch("/inquiries", { status });
  const isTenant = user.role === "tenant";
  const canManage = ["owner", "agent"].includes(user.role);

  const closeAndReload = () => {
    setDialog(null);
    request.reload();
  };
  const setStatus = async (inquiry, newStatus) => {
    const done = await run(
      () => api.patch(`/inquiries/${inquiry._id}/status`, { status: newStatus }),
      `Inquiry marked ${newStatus.toLowerCase()}`
    );
    if (done) closeAndReload();
    else setDialog(null);
  };

  const actionsFor = (inquiry) =>
    user.role !== "admin" && (
      <>
        {canManage && inquiry.status !== "Closed" && (
          <Button small variant={inquiry.reply ? "outline" : "solid"} onClick={() => setDialog({ type: "answer", inquiry })}>
            {inquiry.reply ? "Edit answer" : "Answer"}
          </Button>
        )}
        {canManage && inquiry.status === "New" && (
          <Button small variant="outline" busy={busy} onClick={() => setStatus(inquiry, "Contacted")}>
            Mark contacted
          </Button>
        )}
        {inquiry.status !== "Closed" && (
          <Button small variant="outline" onClick={() => setDialog({ type: "close", inquiry })}>
            Close inquiry
          </Button>
        )}
        {canManage && (
          <Button small variant="outline" onClick={() => setDialog({ type: "notes", inquiry })}>
            {inquiry.internalNotes ? "Edit note" : "Add note"}
          </Button>
        )}
      </>
    );

  return (
    <Page
      title={isTenant ? "My inquiries" : "Inquiries"}
      intro={isTenant ? "Answers from the owner or agent show up here." : "Questions from tenants about the listings."}
    >
      <FilterTabs label="Status" options={INQUIRY_STATUSES} value={status} onChange={(value) => setSearchParams(value ? { status: value } : {})} />
      <FetchState request={request}>
        {({ inquiries }) =>
          inquiries.length === 0 ? (
            <EmptyState title="No inquiries here" action={isTenant && !status && <Button to="/dashboard/browse">Find a property</Button>}>
              {isTenant ? "Open a property to ask its owner a question." : "New questions from tenants will appear here."}
            </EmptyState>
          ) : (
            <ul>
              {inquiries.map((inquiry, index) => (
                <RequestRow key={inquiry._id} index={index} request={inquiry} actions={actionsFor(inquiry)} />
              ))}
            </ul>
          )
        }
      </FetchState>

      {dialog?.type === "answer" && <AnswerDialog inquiry={dialog.inquiry} onClose={() => setDialog(null)} onDone={closeAndReload} />}
      {dialog?.type === "notes" && (
        <NotesDialog path="/inquiries" request={dialog.inquiry} onClose={() => setDialog(null)} onDone={closeAndReload} />
      )}
      {dialog?.type === "close" && (
        <ConfirmDialog
          title="Close inquiry"
          message={
            isTenant
              ? "Close it when your question has been answered. You can send a new one any time."
              : "Close it when the tenant's question has been answered."
          }
          confirmLabel="Close inquiry"
          danger={false}
          busy={busy}
          onConfirm={() => setStatus(dialog.inquiry, "Closed")}
          onClose={() => setDialog(null)}
        />
      )}
    </Page>
  );
}
