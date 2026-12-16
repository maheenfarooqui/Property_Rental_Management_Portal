import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck, X } from "lucide-react";

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const containerRef = useRef(null);

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const toast = useMemo(() => {
    const add = (type, message) => {
      const id = nextId++;
      setToasts((list) => [...list.slice(-2), { id, type, message }]);
      setTimeout(() => remove(id), type === "error" ? 7000 : 4000);
    };
    return { success: (m) => add("success", m), error: (m) => add("error", m) };
  }, [remove]);

  // Re-opening the popover lifts messages above a dialog that is open at the moment
  useEffect(() => {
    const container = containerRef.current;
    if (!container?.showPopover || toasts.length === 0) return;
    if (container.matches(":popover-open")) container.hidePopover();
    container.showPopover();
  }, [toasts]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        ref={containerRef}
        popover="manual"
        aria-live="polite"
        className="fixed inset-auto right-4 bottom-4 m-0 w-[min(24rem,calc(100vw-2rem))] overflow-visible border-0 bg-transparent p-0"
      >
        <AnimatePresence>
          {toasts.map(({ id, type, message }) => (
            <motion.div
              key={id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 24 }}
              className={`mt-2 flex items-start gap-3 p-4 text-ivory shadow-lg ${type === "error" ? "bg-rust" : "bg-teal"}`}
            >
              {type === "error" ? <CircleAlert size={20} className="mt-0.5 shrink-0" /> : <CircleCheck size={20} className="mt-0.5 shrink-0" />}
              <p className="grow">{message}</p>
              <button onClick={() => remove(id)} aria-label="Dismiss message" className="mt-0.5">
                <X size={18} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
