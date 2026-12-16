import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { AssignAgentDialog, VisitHoursDialog } from "../../components/ListingDialogs.jsx";
import PropertyImage from "../../components/PropertyImage.jsx";
import Button from "../../components/ui/Button.jsx";
import { ConfirmDialog } from "../../components/ui/Modal.jsx";
import Page, { FilterTabs } from "../../components/ui/Page.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { EmptyState, FetchState } from "../../components/ui/Feedback.jsx";
import useAction from "../../hooks/useAction.js";
import useFetch from "../../hooks/useFetch.js";
import api from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { AVAILABILITY_OPTIONS, PROPERTY_STATUSES } from "../../lib/constants.js";
import { formatRent } from "../../lib/format.js";

const TEXT = {
  admin: { title: "Listings", intro: "Review new listings before they appear in search.", empty: "No listings here" },
  owner: { title: "My properties", intro: "New and edited listings appear in search after an admin approves them.", empty: "No properties here" },
  agent: { title: "Assigned properties", intro: "Owners choose which properties you look after.", empty: "No properties assigned" },
};

export default function Listings() {
  const { user } = useAuth();
  const { busy, run } = useAction();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "";
  const [dialog, setDialog] = useState(null); // { type, property }
  const request = useFetch("/properties/manage", { status });
  const text = TEXT[user.role];
  const isAdmin = user.role === "admin";
  const isOwner = user.role === "owner";

  const closeAndReload = () => {
    setDialog(null);
    request.reload();
  };
  const update = async (action, message) => {
    if (await run(action, message)) closeAndReload();
    else setDialog(null);
  };
  const review = (property, newStatus) =>
    update(() => api.patch(`/properties/${property._id}/review`, { status: newStatus }), `${property.title} was ${newStatus.toLowerCase()}`);

  const actionsFor = (property) => (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {isAdmin && property.status !== "Approved" && (
        <Button small busy={busy} onClick={() => review(property, "Approved")}>
          Approve
        </Button>
      )}
      {isAdmin && property.status !== "Rejected" && (
        <Button small variant="outline" onClick={() => setDialog({ type: "reject", property })}>
          Reject
        </Button>
      )}
      {isOwner && (
        <>
          <select
            aria-label={`Availability of ${property.title}`}
            value={property.availability}
            disabled={busy}
            onChange={({ target }) =>
              update(
                () => api.patch(`/properties/${property._id}/availability`, { availability: target.value }),
                `${property.title} is now ${target.value.toLowerCase()}`
              )
            }
            className="h-9 border border-clay bg-paper px-2"
          >
            {AVAILABILITY_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <Button small variant="outline" to={`/dashboard/listings/${property._id}/edit`}>
            Edit
          </Button>
          <Button small variant="outline" onClick={() => setDialog({ type: "hours", property })}>
            Visit hours
          </Button>
        </>
      )}
      <Button small variant="outline" onClick={() => setDialog({ type: "agent", property })}>
        Assign agent
      </Button>
      <Button small variant="danger" onClick={() => setDialog({ type: "delete", property })}>
        Delete
      </Button>
    </div>
  );

  return (
    <Page title={text.title} intro={text.intro} actions={isOwner && <Button to="/dashboard/listings/new">Add property</Button>}>
      <FilterTabs label="Approval" options={PROPERTY_STATUSES} value={status} onChange={(value) => setSearchParams(value ? { status: value } : {})} />

      <FetchState request={request}>
        {({ properties }) =>
          properties.length === 0 ? (
            <EmptyState title={text.empty} action={isOwner && !status && <Button to="/dashboard/listings/new">Add your first property</Button>}>
              {status && "Choose another filter to see more."}
            </EmptyState>
          ) : (
            <ul className="space-y-8">
              {properties.map((property, index) => (
                <motion.li
                  key={property._id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 6) * 0.05 }}
                  className="grid gap-5 border-b border-line pb-8 sm:grid-cols-[13rem_1fr]"
                >
                  <Link to={`/dashboard/properties/${property._id}`} tabIndex={-1} aria-hidden="true">
                    <PropertyImage property={property} className="aspect-[4/3] w-full" />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-2xl break-words">
                          <Link to={`/dashboard/properties/${property._id}`} className="hover:underline">
                            {property.title}
                          </Link>
                        </h2>
                        <p className="text-muted">{property.location}</p>
                      </div>
                      <div className="flex gap-2">
                        <StatusBadge status={property.status} />
                        {property.availability !== "Available" && <StatusBadge status={property.availability} />}
                      </div>
                    </div>
                    <p className="mt-2">
                      <span className="font-semibold text-teal">{formatRent(property.rent)}</span> per month
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {!isOwner && `Owner: ${property.owner?.name}. `}
                      Agent: {property.assignedAgent?.name || "not assigned"}.
                    </p>
                    {(isAdmin || isOwner) && actionsFor(property)}
                  </div>
                </motion.li>
              ))}
            </ul>
          )
        }
      </FetchState>

      {dialog?.type === "agent" && <AssignAgentDialog property={dialog.property} onClose={() => setDialog(null)} onDone={closeAndReload} />}
      {dialog?.type === "hours" && <VisitHoursDialog property={dialog.property} onClose={() => setDialog(null)} onDone={closeAndReload} />}
      {dialog?.type === "reject" && (
        <ConfirmDialog
          title="Reject listing"
          message={`${dialog.property.title} will not appear in search. The owner can edit it to send it for review again.`}
          confirmLabel="Reject"
          busy={busy}
          onConfirm={() => review(dialog.property, "Rejected")}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title="Delete listing"
          message={`${dialog.property.title}, its photos, inquiries and visits will be deleted for good. To keep the records, set it to Rented or Unavailable instead.`}
          confirmLabel="Delete"
          busy={busy}
          onConfirm={() => update(() => api.delete(`/properties/${dialog.property._id}`), "Listing deleted")}
          onClose={() => setDialog(null)}
        />
      )}
    </Page>
  );
}
