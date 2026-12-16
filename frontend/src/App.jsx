import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import PublicLayout from "./components/PublicLayout.jsx";
import { EmptyState, Loader } from "./components/ui/Feedback.jsx";
import Button from "./components/ui/Button.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/auth/Login.jsx";
import Signup from "./pages/auth/Signup.jsx";
import Overview from "./pages/dashboard/Overview.jsx";
import Users from "./pages/dashboard/Users.jsx";
import Listings from "./pages/dashboard/Listings.jsx";
import ListingForm from "./pages/dashboard/ListingForm.jsx";
import Browse from "./pages/dashboard/Browse.jsx";
import PropertyDetails from "./pages/dashboard/PropertyDetails.jsx";
import Inquiries from "./pages/dashboard/Inquiries.jsx";
import Visits from "./pages/dashboard/Visits.jsx";
import Profile from "./pages/dashboard/Profile.jsx";

// These checks only decide what to show. The real protection is in the backend.
function LoggedIn({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/access-denied" replace />;
  return <Outlet />;
}

// After login, goes back to the page that asked for it, such as a property
function GuestOnly() {
  const { user } = useAuth();
  const { state } = useLocation();
  return user ? <Navigate to={state?.from || "/dashboard"} replace /> : <Outlet />;
}

function Message({ title, children, action }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center p-6">
      <EmptyState title={title} action={action}>
        {children}
      </EmptyState>
    </main>
  );
}

export default function App() {
  const { checking, connectionError, restoreSession } = useAuth();

  if (checking) return <Loader label="Opening your account" />;
  if (connectionError) {
    return (
      <Message title="No connection" action={<Button onClick={restoreSession}>Try again</Button>}>
        {connectionError}
      </Message>
    );
  }

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/properties" element={<Browse basePath="/properties" />} />
        <Route path="/properties/:id" element={<PropertyDetails />} />
      </Route>

      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<LoggedIn />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="inquiries" element={<Inquiries />} />
          <Route path="visits" element={<Visits />} />
          <Route path="profile" element={<Profile />} />
          <Route path="properties/:id" element={<PropertyDetails />} />

          <Route element={<LoggedIn roles={["admin"]} />}>
            <Route path="users" element={<Users />} />
          </Route>
          <Route element={<LoggedIn roles={["admin", "owner", "agent"]} />}>
            <Route path="listings" element={<Listings />} />
          </Route>
          <Route element={<LoggedIn roles={["owner"]} />}>
            <Route path="listings/new" element={<ListingForm key="new" />} />
            <Route path="listings/:id/edit" element={<ListingForm key="edit" />} />
          </Route>
          <Route element={<LoggedIn roles={["tenant"]} />}>
            <Route path="browse" element={<Browse />} />
          </Route>
        </Route>
      </Route>

      <Route
        path="/access-denied"
        element={
          <Message title="Access denied" action={<Button to="/dashboard">Go to my dashboard</Button>}>
            Your account type cannot open this page.
          </Message>
        }
      />
      <Route
        path="*"
        element={
          <Message title="Page not found" action={<Button to="/dashboard">Go to my dashboard</Button>}>
            The address may be mistyped, or the page was removed.
          </Message>
        }
      />
    </Routes>
  );
}
