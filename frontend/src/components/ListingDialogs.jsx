import { useState } from "react";
import SlotPicker from "./SlotPicker.jsx";
import Button from "./ui/Button.jsx";
import Modal from "./ui/Modal.jsx";
import { FetchState } from "./ui/Feedback.jsx";
import useAction from "../hooks/useAction.js";
import useFetch from "../hooks/useFetch.js";
import api from "../api/client.js";

export function AssignAgentDialog({ property, onClose, onDone }) {
  const { busy, run } = useAction();
  const request = useFetch("/assignments/agents");
  const currentId = property.assignedAgent?._id;
  const [agent, setAgent] = useState(currentId || "");

  const save = async () => {
    if (await run(() => api.post("/assignments", { property: property._id, agent }), "Agent assigned")) onDone();
  };

  return (
    <Modal title="Assign agent" onClose={onClose}>
      <p className="mb-5 text-muted">The agent can answer inquiries and manage visits for {property.title}.</p>
      <FetchState request={request}>
        {({ agents }) =>
          agents.length === 0 ? (
            <p>There are no active agents yet. An agent needs to create an account first.</p>
          ) : (
            <>
              <ul className="max-h-80 overflow-y-auto border-t border-line">
                {agents.map(({ _id, name, email, phone }) => (
                  <li key={_id} className="border-b border-line">
                    <label className={`flex cursor-pointer items-center gap-4 p-3 ${agent === _id ? "bg-seafoam/30" : "hover:bg-sand"}`}>
                      <input type="radio" name="agent" checked={agent === _id} onChange={() => setAgent(_id)} className="size-4 accent-teal" />
                      <span className="min-w-0">
                        <span className="font-semibold">{name}</span>
                        {_id === currentId && <span className="text-muted"> (current)</span>}
                        <span className="block truncate text-sm text-muted">{[email, phone].filter(Boolean).join(", ")}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <Button busy={busy} disabled={!agent || agent === currentId} onClick={save} className="mt-6 w-full">
                Assign agent
              </Button>
            </>
          )
        }
      </FetchState>
    </Modal>
  );
}

export function VisitHoursDialog({ property, onClose, onDone }) {
  const { busy, run } = useAction();
  const [slots, setSlots] = useState(property.visitSlots || []);

  const save = async () => {
    const saved = await run(() => api.patch(`/properties/${property._id}/visit-slots`, { visitSlots: slots }), "Visit hours saved");
    if (saved) onDone();
  };

  return (
    <Modal title="Visit hours" wide onClose={onClose}>
      <p className="mb-6 text-muted">Tenants can only request the hours you open here. Visits already booked stay as they are.</p>
      <SlotPicker value={slots} onChange={setSlots} />
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        {slots.length > 0 && (
          <Button variant="outline" onClick={() => setSlots([])}>
            Clear all hours
          </Button>
        )}
        <Button busy={busy} onClick={save}>
          Save visit hours
        </Button>
      </div>
    </Modal>
  );
}
