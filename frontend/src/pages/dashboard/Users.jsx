import { useState } from "react";
import Avatar from "../../components/Avatar.jsx";
import PasswordField from "../../components/PasswordField.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Modal, { ConfirmDialog } from "../../components/ui/Modal.jsx";
import Page, { FilterTabs } from "../../components/ui/Page.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { EmptyState, FetchState } from "../../components/ui/Feedback.jsx";
import useAction from "../../hooks/useAction.js";
import useFetch from "../../hooks/useFetch.js";
import api from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { USER_ROLES } from "../../lib/constants.js";
import { capitalize } from "../../lib/format.js";

const ROLE_OPTIONS = USER_ROLES.map((role) => ({ value: role, label: capitalize(role) }));

function CreateUser({ onClose, onCreated }) {
  const { busy, run } = useAction();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "owner" });
  const field = (name) => ({ name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const submit = async (event) => {
    event.preventDefault();
    if (await run(() => api.post("/users", form), `${form.name} can now login`)) onCreated();
  };

  return (
    <Modal title="Create user" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Role" options={ROLE_OPTIONS} {...field("role")} />
        <Field label="Full name" required {...field("name")} />
        <Field label="Email" type="email" required {...field("email")} />
        <Field label="Phone (optional)" type="tel" {...field("phone")} />
        <PasswordField label="Password" required minLength={6} autoComplete="new-password" hint="At least 6 characters" {...field("password")} />
        <Button type="submit" busy={busy} className="w-full">
          Create user
        </Button>
      </form>
    </Modal>
  );
}

// Text for the confirmation of a role change ({ user, newRole }) or a status change ({ user })
const describeChange = ({ user, newRole }) => {
  if (newRole) {
    return {
      title: "Change role",
      message: `${user.name} will become ${newRole} and lose access to the ${user.role} pages.`,
      confirmLabel: "Change role",
      danger: false,
    };
  }
  return user.isActive
    ? {
        title: "Suspend account",
        message: `${user.name} will be logged out and cannot login until you activate the account again.`,
        confirmLabel: "Suspend",
        danger: true,
      }
    : { title: "Activate account", message: `${user.name} will be able to login again.`, confirmLabel: "Activate", danger: false };
};

export default function Users() {
  const { user: me } = useAuth();
  const { busy, run } = useAction();
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [change, setChange] = useState(null);
  const request = useFetch("/users", { role: role.toLowerCase(), search: query });

  const confirmChange = async () => {
    const { user, newRole } = change;
    const done = newRole
      ? await run(() => api.put(`/users/${user._id}`, { role: newRole }), `${user.name} is now ${newRole}`)
      : await run(
          () => api.patch(`/users/${user._id}/status`, { isActive: !user.isActive }),
          `${user.name} was ${user.isActive ? "suspended" : "activated"}`
        );
    setChange(null);
    if (done) request.reload();
  };

  return (
    <Page title="Users" intro="Create accounts, change roles, and suspend access." actions={<Button onClick={() => setCreating(true)}>Create user</Button>}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim());
        }}
        className="mb-4 flex max-w-lg items-end gap-2"
      >
        <Field label="Search by name or email" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="grow" />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      <FilterTabs label="Role" options={USER_ROLES.map(capitalize)} value={role} onChange={setRole} />

      <FetchState request={request}>
        {({ users }) =>
          users.length === 0 ? (
            <EmptyState title="No users found">Try another name or role.</EmptyState>
          ) : (
            <ul>
              {users.map((user) => {
                const isMe = user._id === me._id;
                return (
                  <li
                    key={user._id}
                    className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line py-4 md:grid-cols-[1fr_9rem_7rem_8rem]"
                  >
                    <div className="col-span-2 flex min-w-0 items-center gap-4 md:col-span-1">
                      <Avatar user={user} size={44} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {user.name} {isMe && <span className="font-normal text-muted">(you)</span>}
                        </p>
                        <p className="truncate text-sm text-muted">{[user.email, user.phone].filter(Boolean).join(", ")}</p>
                      </div>
                    </div>
                    <select
                      aria-label={`Role of ${user.name}`}
                      value={user.role}
                      disabled={isMe}
                      onChange={(event) => setChange({ user, newRole: event.target.value })}
                      className="h-10 border border-clay bg-paper px-2 disabled:bg-sand disabled:text-muted"
                    >
                      {ROLE_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <span>
                      <StatusBadge status={user.isActive ? "Active" : "Suspended"} />
                    </span>
                    {!isMe && (
                      <Button small variant={user.isActive ? "danger" : "outline"} onClick={() => setChange({ user })}>
                        {user.isActive ? "Suspend" : "Activate"}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        }
      </FetchState>

      {creating && (
        <CreateUser
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            request.reload();
          }}
        />
      )}
      {change && <ConfirmDialog {...describeChange(change)} busy={busy} onConfirm={confirmChange} onClose={() => setChange(null)} />}
    </Page>
  );
}
