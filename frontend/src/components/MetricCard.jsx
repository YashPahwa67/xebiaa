import { jsx, jsxs } from "react/jsx-runtime";
import { useAnimatedNumber } from "../hooks/useAnimatedNumber";
function MetricCard({ label, value, accent = "default", icon, loading }) {
  const animated = useAnimatedNumber(value ?? 0);
  const accentClass = accent !== "default" ? `accent-${accent}` : "";
  return /* @__PURE__ */ jsxs("div", { className: `metric-card interactive-card ${accentClass}`, children: [
    /* @__PURE__ */ jsx("div", { className: "metric-icon", children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "metric-content", children: [
      /* @__PURE__ */ jsx("span", { className: "metric-label", children: label }),
      loading ? /* @__PURE__ */ jsx("div", { className: "metric-skeleton" }) : /* @__PURE__ */ jsx("span", { className: "metric-value", "data-value": value, children: value != null ? animated.toLocaleString() : "\u2014" })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "metric-glow" })
  ] });
}
export {
  MetricCard
};
