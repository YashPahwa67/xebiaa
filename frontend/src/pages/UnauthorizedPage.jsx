import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
function UnauthorizedPage() {
  const { user } = useAuth();
  return /* @__PURE__ */ jsx("div", { className: "auth-page", children: /* @__PURE__ */ jsxs("div", { className: "auth-card text-center", children: [
    /* @__PURE__ */ jsx("div", { className: "error-code shake", children: "403" }),
    /* @__PURE__ */ jsx("h1", { children: "Access Denied" }),
    /* @__PURE__ */ jsx("p", { children: "You do not have permission to access this page." }),
    /* @__PURE__ */ jsx(
      Link,
      {
        to: user?.role === "ADMIN" ? "/admin" : user ? "/student" : "/login",
        className: "btn btn-primary",
        children: "Go to Dashboard"
      }
    )
  ] }) });
}
export {
  UnauthorizedPage
};
