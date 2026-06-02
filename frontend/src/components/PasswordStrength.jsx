import { jsx, jsxs } from "react/jsx-runtime";
function getStrength(password) {
  if (!password) return { score: 0, label: "", color: "var(--border)" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 2) return { score: 1, label: "Weak", color: "var(--danger)" };
  if (score <= 3) return { score: 2, label: "Fair", color: "var(--warning)" };
  if (score <= 4) return { score: 3, label: "Good", color: "var(--primary)" };
  return { score: 4, label: "Strong", color: "var(--success)" };
}
function PasswordStrength({ password }) {
  const { score, label, color } = getStrength(password);
  if (!password) return null;
  return /* @__PURE__ */ jsxs("div", { className: "password-strength", children: [
    /* @__PURE__ */ jsx("div", { className: "strength-bars", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx(
      "div",
      {
        className: "strength-bar",
        style: {
          background: i <= score ? color : "var(--border)",
          transform: i <= score ? "scaleY(1)" : "scaleY(0.3)"
        }
      },
      i
    )) }),
    /* @__PURE__ */ jsx("span", { className: "strength-label", style: { color }, children: label })
  ] });
}
export {
  PasswordStrength
};
