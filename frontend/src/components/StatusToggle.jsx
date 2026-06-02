import { jsx, jsxs } from "react/jsx-runtime";
function StatusToggle({ active, disabled, onChange }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": active,
      disabled,
      className: `status-toggle ${active ? "on" : "off"}`,
      onClick: () => onChange(!active),
      title: active ? "Deactivate user" : "Activate user",
      children: [
        /* @__PURE__ */ jsx("span", { className: "status-toggle-track", children: /* @__PURE__ */ jsx("span", { className: "status-toggle-thumb" }) }),
        /* @__PURE__ */ jsx("span", { className: "status-toggle-text", children: active ? "Active" : "Inactive" })
      ]
    }
  );
}
export {
  StatusToggle
};
