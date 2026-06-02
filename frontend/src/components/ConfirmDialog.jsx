import { jsx, jsxs } from "react/jsx-runtime";
import { Modal } from "./Modal";
function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel
}) {
  return /* @__PURE__ */ jsxs(Modal, { open, onClose: onCancel, title, size: "md", children: [
    /* @__PURE__ */ jsx("p", { className: "confirm-message", children: message }),
    /* @__PURE__ */ jsxs("div", { className: "modal-actions", children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: "btn btn-ghost", onClick: onCancel, disabled: loading, children: cancelLabel }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: `btn btn-${variant === "danger" ? "danger" : variant === "warning" ? "warning" : "primary"}`,
          onClick: onConfirm,
          disabled: loading,
          children: [
            loading ? /* @__PURE__ */ jsx("span", { className: "btn-spinner" }) : null,
            loading ? "Processing..." : confirmLabel
          ]
        }
      )
    ] })
  ] });
}
export {
  ConfirmDialog
};
