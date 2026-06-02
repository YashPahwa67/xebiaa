import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function TableSkeleton({ rows = 5 }) {
  return /* @__PURE__ */ jsx(Fragment, { children: Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxs("tr", { className: "skeleton-row", children: [
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-circle" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-80" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-100" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-60" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-40" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-40" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-50" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-70" }) }),
    /* @__PURE__ */ jsx("td", { children: /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-90" }) })
  ] }, i)) });
}
export {
  TableSkeleton
};
