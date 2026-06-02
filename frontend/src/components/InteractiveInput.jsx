import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
function InteractiveInput({ label, icon, className = "", ...props }) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(props.value);
  return /* @__PURE__ */ jsxs("div", { className: `interactive-input ${focused ? "focused" : ""} ${hasValue ? "filled" : ""} ${className}`, children: [
    icon && /* @__PURE__ */ jsx("span", { className: "input-icon", children: icon }),
    /* @__PURE__ */ jsx(
      "input",
      {
        ...props,
        placeholder: " ",
        onFocus: (e) => {
          setFocused(true);
          props.onFocus?.(e);
        },
        onBlur: (e) => {
          setFocused(false);
          props.onBlur?.(e);
        }
      }
    ),
    /* @__PURE__ */ jsx("label", { htmlFor: props.id, children: label }),
    /* @__PURE__ */ jsx("span", { className: "input-focus-ring" })
  ] });
}
export {
  InteractiveInput
};
