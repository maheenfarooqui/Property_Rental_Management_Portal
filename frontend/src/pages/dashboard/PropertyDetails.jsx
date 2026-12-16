import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import PropertyImage from "../../components/PropertyImage.jsx";
import SlotChooser from "../../components/SlotChooser.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Page from "../../components/ui/Page.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { FetchState } from "../../components/ui/Feedback.jsx";
import useAction from "../../hooks/useAction.js";
import useFetch from "../../hooks/useFetch.js";
import api from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatRent, formatTime, formatVisitDate, imageUrl } from "../../lib/format.js";

function Gallery({ property }) {
  const [current, setCurrent] = useState(0);
  const { images, title } = property;
  if (images.length === 0) return <PropertyImage property={property} className="aspect-[16/9] w-full" />;

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden bg-sand">
        <AnimatePresence initial={false}>
          <motion.img
            key={images[current].fileId}
            src={imageUrl(images[current].url, 1400)}
            alt={`${title}, photo ${current + 1} of ${images.length}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <button
              key={image.fileId}
              type="button"
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
              className={`aspect-[4/3] border-b-2 transition-opacity ${index === current ? "border-teal" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <img src={imageUrl(image.url, 240)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const TABS = [
  { value: "visit", label: "Request a visit" },
  { value: "inquiry", label: "Ask a question" },
];

function TenantActions({ property, onChanged }) {
  const navigate = useNavigate();
  const { busy, run } = useAction();
  const [tab, setTab] = useState("visit");
  const [slot, setSlot] = useState({ date: "", time: "" });
  const [note, setNote] = useState("");
  const [question, setQuestion] = useState("");

  if (property.availability !== "Available") {
    return <p>This property is not available at the moment, so new requests are closed.</p>;
  }

  const requestVisit = async (event) => {
    event.preventDefault();
    const body = { property: property._id, preferredDate: slot.date, preferredTime: slot.time, message: note };
    if (await run(() => api.post("/visits", body), "Visit requested. The reply will show up in My visits.")) {
      navigate("/dashboard/visits");
    } else {
      // Someone else may just have booked this hour, so load the open hours again
      setSlot({ date: "", time: "" });
      onChanged();
    }
  };

  const sendInquiry = async (event) => {
    event.preventDefault();
    const body = { property: property._id, message: question };
    if (await run(() => api.post("/inquiries", body), "Inquiry sent")) navigate("/dashboard/inquiries");
  };

  return (
    <>
      <div className="mb-6 grid grid-cols-2 border border-teal">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={`px-2 py-3 font-semibold transition-colors ${tab === value ? "bg-teal text-ivory" : "text-teal"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "inquiry" ? (
        <form onSubmit={sendInquiry} className="space-y-5">
          <Field label="Your question" rows={5} required maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} />
          <Button type="submit" busy={busy} disabled={!question.trim()} className="w-full">
            Send inquiry
          </Button>
        </form>
      ) : property.visitSlots.length === 0 ? (
        <p className="text-muted">There are no open visit hours right now. Ask a question to arrange one with the owner.</p>
      ) : (
        <form onSubmit={requestVisit} className="space-y-5">
          <SlotChooser slots={property.visitSlots} value={slot} onChange={setSlot} />
          <Field label="Message (optional)" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          <Button type="submit" busy={busy} disabled={!slot.time} className="w-full">
            Request visit
          </Button>
        </form>
      )}
    </>
  );
}

function Contact({ label, person }) {
  if (!person) return null;
  return (
    <div className="border-b border-line py-3">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-semibold">{person.name}</p>
      {person.email && <p className="break-all">{person.email}</p>}
      {person.phone && <p>{person.phone}</p>}
    </div>
  );
}

function OpenHours({ slots }) {
  return (
    <>
      <p className="mt-4 mb-2 font-semibold text-teal">Open visit hours</p>
      {slots.length === 0 ? (
        <p className="text-muted">None. Tenants can only send inquiries.</p>
      ) : (
        <ul className="max-h-64 space-y-2 overflow-y-auto">
          {slots.map(({ date, times }) => (
            <li key={date}>
              {formatVisitDate(date)}
              <span className="block text-sm text-muted">{times.map(formatTime).join(", ")}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function GuestPanel({ property }) {
  const state = { from: `/properties/${property._id}` };
  if (property.availability !== "Available") {
    return <p>This property is not available at the moment, so new requests are closed.</p>;
  }
  return (
    <>
      <OpenHours slots={property.visitSlots} />
      <p className="mt-6 mb-4">Login as a tenant to request a visit or ask a question.</p>
      <div className="grid gap-3">
        <Button to="/login" state={state}>
          Login
        </Button>
        <Button to="/signup" state={state} variant="outline">
          Create an account
        </Button>
      </div>
    </>
  );
}

function StaffPanel({ property, isAdmin, onChanged }) {
  const { busy, run } = useAction();
  const review = async (status) => {
    if (await run(() => api.patch(`/properties/${property._id}/review`, { status }), `Listing ${status.toLowerCase()}`)) onChanged();
  };

  return (
    <>
      <div className="mb-4 flex gap-2">
        <StatusBadge status={property.status} />
        <StatusBadge status={property.availability} />
      </div>
      {isAdmin && property.status === "Pending" && (
        <div className="mb-4 grid grid-cols-2 gap-3">
          <Button busy={busy} className="px-3" onClick={() => review("Approved")}>
            Approve
          </Button>
          <Button variant="danger" disabled={busy} className="px-3" onClick={() => review("Rejected")}>
            Reject
          </Button>
        </div>
      )}
      <Contact label="Owner" person={property.owner} />
      <Contact label="Agent" person={property.assignedAgent} />
      <OpenHours slots={property.visitSlots} />
    </>
  );
}

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const request = useFetch(`/properties/${id}`);

  return (
    <FetchState request={request}>
      {({ property }) => (
        <Page
          title={property.title}
          intro={property.location}
          actions={
            <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-2 font-semibold text-teal hover:underline">
              <ArrowLeft size={18} /> Back
            </button>
          }
        >
          <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
            <div className="min-w-0">
              <Gallery property={property} />
              <dl className="my-8 grid grid-cols-2 border-t border-l border-line sm:grid-cols-4">
                {[
                  ["Type", property.propertyType],
                  ["Bedrooms", property.bedrooms],
                  ["Bathrooms", property.bathrooms],
                  ["Area (sq ft)", property.area.toLocaleString()],
                ].map(([label, value]) => (
                  <div key={label} className="border-r border-b border-line p-4">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="font-display text-2xl text-teal">{value}</dd>
                  </div>
                ))}
              </dl>
              <h2 className="mb-2 text-2xl">About this property</h2>
              <p className="max-w-prose break-words whitespace-pre-line">{property.description}</p>
              {property.amenities.length > 0 && (
                <>
                  <h2 className="mt-8 mb-3 text-2xl">Amenities</h2>
                  <ul className="flex flex-wrap gap-2">
                    {property.amenities.map((item, index) => (
                      <li key={index} className="bg-sand px-3 py-1.5">
                        {item}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <aside className="h-fit border-t-2 border-teal bg-paper p-6 lg:sticky lg:top-8">
              <p className="mb-5">
                <span className="font-display text-3xl text-teal">{formatRent(property.rent)}</span> per month
              </p>
              {!user ? (
                <GuestPanel property={property} />
              ) : user.role === "tenant" ? (
                <TenantActions property={property} onChanged={request.reload} />
              ) : (
                <StaffPanel property={property} isAdmin={user.role === "admin"} onChanged={request.reload} />
              )}
            </aside>
          </div>
        </Page>
      )}
    </FetchState>
  );
}
