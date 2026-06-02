import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/authApi";
import { useToast } from "../context/ToastContext";
import { FileDropzone } from "../components/FileDropzone";
import { PasswordStrength } from "../components/PasswordStrength";
import { InteractiveInput } from "../components/InteractiveInput";
function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    contactNumber: "",
    password: "",
    confirmPassword: ""
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const handleFile = (file) => {
    setProfilePicture(file);
    if (file) setPreview(URL.createObjectURL(file));
    else setPreview(null);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!profilePicture) {
      toast.error("Profile picture is required");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("fullName", form.fullName);
      fd.append("email", form.email);
      fd.append("contactNumber", form.contactNumber);
      fd.append("password", form.password);
      fd.append("confirmPassword", form.confirmPassword);
      fd.append("profilePicture", profilePicture);
      await register(fd);
      toast.success("Registration successful! Please sign in.");
      navigate("/login");
    } catch (err) {
      const res = err?.response?.data;
      toast.error(res?.errors?.[0]?.msg || res?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "auth-page", children: /* @__PURE__ */ jsxs("div", { className: "auth-card auth-card-wide", children: [
    /* @__PURE__ */ jsxs("div", { className: "auth-header", children: [
      /* @__PURE__ */ jsx("h1", { children: "Student Registration" }),
      /* @__PURE__ */ jsx("p", { children: "Create your account \u2014 drag & drop your photo below" })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "form", children: [
      /* @__PURE__ */ jsxs("div", { className: "form-row", children: [
        /* @__PURE__ */ jsx(
          InteractiveInput,
          {
            id: "fullName",
            label: "Full Name",
            icon: "\u{1F464}",
            value: form.fullName,
            onChange: (e) => setForm({ ...form, fullName: e.target.value }),
            required: true
          }
        ),
        /* @__PURE__ */ jsx(
          InteractiveInput,
          {
            id: "email",
            label: "Email Address",
            type: "email",
            icon: "\u2709\uFE0F",
            value: form.email,
            onChange: (e) => setForm({ ...form, email: e.target.value }),
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        InteractiveInput,
        {
          id: "contact",
          label: "Contact Number",
          icon: "\u{1F4F1}",
          value: form.contactNumber,
          onChange: (e) => setForm({ ...form, contactNumber: e.target.value }),
          required: true
        }
      ),
      /* @__PURE__ */ jsx(FileDropzone, { onFile: handleFile, preview, required: true }),
      /* @__PURE__ */ jsxs("div", { className: "form-row", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "interactive-input filled", children: [
            /* @__PURE__ */ jsx("span", { className: "input-icon", children: "\u{1F512}" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: "password",
                type: showPassword ? "text" : "password",
                value: form.password,
                onChange: (e) => setForm({ ...form, password: e.target.value }),
                required: true,
                minLength: 8,
                placeholder: " "
              }
            ),
            /* @__PURE__ */ jsx("label", { htmlFor: "password", children: "Password" }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: "password-toggle",
                onClick: () => setShowPassword((s) => !s),
                tabIndex: -1,
                children: showPassword ? "\u{1F648}" : "\u{1F441}"
              }
            )
          ] }),
          /* @__PURE__ */ jsx(PasswordStrength, { password: form.password })
        ] }),
        /* @__PURE__ */ jsx(
          InteractiveInput,
          {
            id: "confirm",
            label: "Confirm Password",
            type: "password",
            icon: "\u{1F512}",
            value: form.confirmPassword,
            onChange: (e) => setForm({ ...form, confirmPassword: e.target.value }),
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsx("button", { type: "submit", className: "btn btn-primary btn-block", disabled: loading, children: loading ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: "btn-spinner" }),
        " Creating account..."
      ] }) : "Register" })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "auth-footer", children: [
      "Already have an account? ",
      /* @__PURE__ */ jsx(Link, { to: "/login", children: "Sign in" })
    ] })
  ] }) });
}
export {
  RegisterPage
};
