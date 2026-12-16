import { useState } from "react";
import { getErrorMessage } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";

// Runs an API call, shows the result as a message and tells if it worked
export default function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const run = async (action, successMessage) => {
    setBusy(true);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
