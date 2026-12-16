import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Page from "../../components/ui/Page.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { FetchState } from "../../components/ui/Feedback.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatTime, formatVisitDate, visitSlot } from "../../lib/format.js";

// Large numbers in a ruled grid. Each one opens the page it counts.
function Figures({ items }) {
  return (
    <ul className="grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
      {items.map(({ label, value, note, to }, index) => (
        <motion.li
          key={label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.07 }}
          className="border-r border-b border-line"
        >
          <Link to={to} className="block h-full p-5 transition-colors hover:bg-sand sm:p-6">
            <span className="block font-display text-5xl text-teal">{value}</span>
            <span className="mt-2 block font-semibold">{label}</span>
            <span className="mt-0.5 block text-sm text-muted">{note}</span>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}

function Section({ title, to, children }) {
  return (
    <section>
      <div className="mb-1 flex items-baseline justify-between border-b border-teal pb-3">
        <h2 className="text-2xl">{title}</h2>
        <Link to={to} className="flex items-center gap-1.5 font-semibold text-teal hover:underline">
          View all <ArrowRight size={16} />
        </Link>
      </div>
      {children}
    </section>
  );
}

function Breakdown({ title, to, counts, statuses }) {
  return (
    <Section title={title} to={to}>
      <dl>
        {statuses.map((status) => (
          <div key={status} className="flex justify-between border-b border-line py-2.5">
            <dt>{status}</dt>
            <dd className="font-semibold text-teal">{counts[status] || 0}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function AdminOverview() {
  const request = useFetch("/stats");
  return (
    <FetchState request={request}>
      {({ users, properties, pendingApprovals, availability, inquiries, visits }) => (
        <div className="space-y-12">
          <Figures
            items={[
              { label: "Waiting for approval", value: pendingApprovals, note: "Listings to review", to: "/dashboard/listings?status=Pending" },
              { label: "Listings", value: properties.total, note: `${availability.Rented || 0} rented`, to: "/dashboard/listings" },
              {
                label: "Users",
                value: users.total,
                note: `Tenants ${users.tenant || 0}, owners ${users.owner || 0}, agents ${users.agent || 0}`,
                to: "/dashboard/users",
              },
              { label: "Visit requests", value: visits.total, note: `${visits.Pending || 0} pending`, to: "/dashboard/visits" },
            ]}
          />
          <div className="grid gap-10 md:grid-cols-3">
            <Breakdown title="Listings" to="/dashboard/listings" counts={properties} statuses={["Pending", "Approved", "Rejected"]} />
            <Breakdown title="Inquiries" to="/dashboard/inquiries" counts={inquiries} statuses={["New", "Contacted", "Closed"]} />
            <Breakdown title="Visits" to="/dashboard/visits" counts={visits} statuses={["Pending", "Confirmed", "Rescheduled", "Completed"]} />
          </div>
        </div>
      )}
    </FetchState>
  );
}

const countStatus = (list, ...statuses) => list.filter(({ status }) => statuses.includes(status)).length;

const getFigures = (role, visits, inquiries, listings) => {
  const isTenant = role === "tenant";
  const figures = [
    { label: "Booked visits", value: countStatus(visits, "Confirmed", "Rescheduled"), note: "Confirmed or rescheduled", to: "/dashboard/visits" },
    {
      label: "Pending visits",
      value: countStatus(visits, "Pending"),
      note: isTenant ? "Waiting for a reply" : "Waiting for your reply",
      to: "/dashboard/visits?status=Pending",
    },
  ];
  if (isTenant) {
    return [
      ...figures,
      { label: "Open inquiries", value: countStatus(inquiries, "New", "Contacted"), note: `${inquiries.length} in total`, to: "/dashboard/inquiries" },
      { label: "Completed visits", value: countStatus(visits, "Completed"), note: "Homes you have seen", to: "/dashboard/visits?status=Completed" },
    ];
  }
  return [
    {
      label: role === "owner" ? "My properties" : "Assigned properties",
      value: listings.length,
      note: `${countStatus(listings, "Pending")} waiting for approval`,
      to: "/dashboard/listings",
    },
    ...figures,
    { label: "New inquiries", value: countStatus(inquiries, "New"), note: `${inquiries.length} in total`, to: "/dashboard/inquiries?status=New" },
  ];
};

const getUpcoming = (visits) =>
  visits
    .filter(({ status, visitAt }) => ["Pending", "Confirmed", "Rescheduled"].includes(status) && new Date(visitAt) > new Date())
    .sort((a, b) => new Date(a.visitAt) - new Date(b.visitAt))
    .slice(0, 5);

function UpcomingVisits({ visits, emptyText }) {
  if (visits.length === 0) return <p className="py-6 text-muted">{emptyText}</p>;
  return (
    <ul>
      {visits.map((visit) => {
        const slot = visitSlot(visit);
        return (
          <li key={visit._id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-4">
            <span className="w-64 font-display text-lg text-teal">
              {formatVisitDate(slot.date)}, {formatTime(slot.time)}
            </span>
            <span className="min-w-40 grow">
              {visit.property?.title}
              {visit.tenant?.name && <span className="text-muted"> with {visit.tenant.name}</span>}
            </span>
            <StatusBadge status={visit.status} />
          </li>
        );
      })}
    </ul>
  );
}

function MemberOverview({ role }) {
  const isTenant = role === "tenant";
  const requests = [useFetch("/visits"), useFetch("/inquiries"), useFetch(isTenant ? null : "/properties/manage")];
  const [visits, inquiries, listings] = requests;

  // Treated as one request: shows the first problem, and "Try again" reloads everything
  const ready = visits.data && inquiries.data && (isTenant || listings.data);
  const combined = {
    data: ready ? { visits: visits.data.visits, inquiries: inquiries.data.inquiries, properties: listings.data?.properties || [] } : null,
    error: visits.error || inquiries.error || listings.error,
    reload: () => requests.forEach((request) => request.reload()),
  };

  return (
    <FetchState request={combined}>
      {(data) => (
        <div className="space-y-12">
          <Figures items={getFigures(role, data.visits, data.inquiries, data.properties)} />
          <Section title="Next visits" to="/dashboard/visits">
            <UpcomingVisits
              visits={getUpcoming(data.visits)}
              emptyText={isTenant ? "No visits planned. Find a property and choose one of its open hours." : "No visits planned yet."}
            />
          </Section>
        </div>
      )}
    </FetchState>
  );
}

const INTROS = {
  admin: "Listings, people and requests across the portal.",
  owner: "Your properties and the people who want to see them.",
  agent: "The properties you look after and their requests.",
  tenant: "Your visits and inquiries in one place.",
};

const ACTIONS = {
  owner: <Button to="/dashboard/listings/new">Add property</Button>,
  tenant: <Button to="/dashboard/browse">Find a property</Button>,
};

export default function Overview() {
  const { user } = useAuth();
  return (
    <Page title={`Welcome, ${user.name.split(" ")[0]}`} intro={INTROS[user.role]} actions={ACTIONS[user.role]}>
      {user.role === "admin" ? <AdminOverview /> : <MemberOverview role={user.role} />}
    </Page>
  );
}
