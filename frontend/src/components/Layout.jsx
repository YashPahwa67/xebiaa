import { jsx, jsxs } from "react/jsx-runtime";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { profileImageUrl } from "../utils/imageUrl";
function Layout({ children, title, nav = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
  const img = profileImageUrl(user?.profilePictureUrl);
  return /* @__PURE__ */ jsxs("div", { className: "layout", children: [
    /* @__PURE__ */ jsxs("aside", { className: "sidebar", children: [
      /* @__PURE__ */ jsxs("div", { className: "sidebar-brand", children: [
        /* @__PURE__ */ jsx("span", { className: "brand-icon", children: "UMS" }),
        /* @__PURE__ */ jsx("span", { children: "User Management" })
      ] }),
      /* @__PURE__ */ jsx("nav", { className: "sidebar-nav", children: nav.map((item) => /* @__PURE__ */ jsx(
        Link,
        {
          to: item.to,
          className: `nav-link ${location.pathname === item.to ? "active" : ""}`,
          children: item.label
        },
        item.to
      )) }),
      /* @__PURE__ */ jsxs("div", { className: "sidebar-footer", children: [
        /* @__PURE__ */ jsxs("div", { className: "user-mini", children: [
          img ? /* @__PURE__ */ jsx("img", { src: img, alt: "", className: "avatar-sm" }) : /* @__PURE__ */ jsx("div", { className: "avatar-sm placeholder", children: user?.fullName?.[0] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("strong", { children: user?.fullName }),
            /* @__PURE__ */ jsx("span", { className: `role-badge ${user?.role?.toLowerCase()}`, children: user?.role })
          ] })
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: handleLogout, children: "Sign out" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("main", { className: "main-content page-enter", children: [
      /* @__PURE__ */ jsx("header", { className: "page-header", children: /* @__PURE__ */ jsx("h1", { children: title }) }),
      children
    ] })
  ] });
}
export {
  Layout
};
