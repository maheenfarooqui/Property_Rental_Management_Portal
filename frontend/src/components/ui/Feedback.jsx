import { LoaderCircle } from "lucide-react";
import Button from "./Button.jsx";

export function Loader({ label = "Loading" }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-20 text-teal">
      <LoaderCircle className="animate-spin" size={22} />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="border-y border-line py-16 text-center">
      <p className="font-display text-2xl text-teal">{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// Wraps anything loaded with useFetch, so every page handles loading and errors the same way
export function FetchState({ request, children }) {
  if (request.data) return children(request.data);
  if (request.error) {
    return (
      <EmptyState title="This could not be loaded" action={<Button variant="outline" onClick={request.reload}>Try again</Button>}>
        {request.error}
      </EmptyState>
    );
  }
  return <Loader />;
}
