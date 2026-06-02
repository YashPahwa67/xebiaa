import { jsx, jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
const ToastContext = createContext(void 0);
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);
  const add = useCallback(
    (message, type = "info") => {
      const id = crypto.randomUUID();
      setToasts((t) => [...t, { id, message, type }]);
      setTimeout(() => dismiss(id), 4e3);
    },
    [dismiss]
  );
  const value = useMemo(
    () => ({
      toast: add,
      success: (m) => add(m, "success"),
      error: (m) => add(m, "error")
    }),
    [add]
  );
  return /* @__PURE__ */ jsxs(ToastContext.Provider, { value, children: [
    children,
    /* @__PURE__ */ jsx("div", { className: "toast-container", "aria-live": "polite", children: toasts.map((t, i) => /* @__PURE__ */ jsxs(
      "div",
      {
        className: `toast toast-${t.type}`,
        style: { "--toast-index": i },
        role: "alert",
        children: [
          /* @__PURE__ */ jsx("span", { className: "toast-icon", children: t.type === "success" ? "\u2713" : t.type === "error" ? "!" : "i" }),
          /* @__PURE__ */ jsx("span", { children: t.message }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "toast-close", onClick: () => dismiss(t.id), "aria-label": "Dismiss", children: "\xD7" })
        ]
      },
      t.id
    )) })
  ] });
}
function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast requires ToastProvider");
  return ctx;
}
export {
  ToastProvider,
  useToast
};
