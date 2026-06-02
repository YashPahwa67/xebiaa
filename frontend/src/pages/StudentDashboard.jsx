import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as studentApi from "../api/studentApi";
import { profileImageUrl } from "../utils/imageUrl";
import { FileDropzone } from "../components/FileDropzone";
import { PasswordStrength } from "../components/PasswordStrength";
function StudentDashboard() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(user);
  const [tab, setTab] = useState("view");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: "", contactNumber: "" });
  const [picture, setPicture] = useState(null);
  const [preview, setPreview] = useState(null);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  useEffect(() => {
    studentApi.getProfile().then((p) => {
      setProfile(p);
      setEditForm({ fullName: p.fullName, contactNumber: p.contactNumber });
      setPreview(profileImageUrl(p.profilePictureUrl) || null);
      setUser(p);
    }).catch(() => toast.error("Failed to load profile")).finally(() => setLoading(false));
  }, [setUser]);
  const handleFile = (file) => {
    setPicture(file);
    if (file) setPreview(URL.createObjectURL(file));
  };
  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("fullName", editForm.fullName);
      fd.append("contactNumber", editForm.contactNumber);
      if (picture) fd.append("profilePicture", picture);
      const updated = await studentApi.updateProfile(fd);
      setProfile(updated);
      setUser(updated);
      setPreview(profileImageUrl(updated.profilePictureUrl) || null);
      toast.success("Profile updated successfully");
      setTab("view");
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(msg || "Update failed");
    } finally {
      setSaving(false);
    }
  };
  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setSaving(true);
    try {
      await studentApi.changePassword(pwdForm);
      toast.success("Password changed successfully");
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      const msg = err?.response?.data?.message;
      toast.error(msg || "Password change failed");
    } finally {
      setSaving(false);
    }
  };
  const img = profileImageUrl(profile?.profilePictureUrl);
  if (loading) {
    return /* @__PURE__ */ jsx(Layout, { title: "Student Dashboard", nav: [{ label: "My Profile", to: "/student" }], children: /* @__PURE__ */ jsxs("div", { className: "profile-card", children: [
      /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-circle", style: { width: 96, height: 96 } }),
      /* @__PURE__ */ jsx("div", { className: "skeleton skeleton-line w-60", style: { marginTop: 16 } })
    ] }) });
  }
  return /* @__PURE__ */ jsxs(Layout, { title: "Student Dashboard", nav: [{ label: "My Profile", to: "/student" }], children: [
    /* @__PURE__ */ jsx("div", { className: "tabs", children: ["view", "edit", "password"].map((t) => /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: tab === t ? "active" : "",
        onClick: () => setTab(t),
        children: t === "view" ? "\u{1F464} View Profile" : t === "edit" ? "\u270F\uFE0F Update Profile" : "\u{1F512} Change Password"
      },
      t
    )) }),
    /* @__PURE__ */ jsx("div", { className: `tab-panel ${tab === "view" ? "tab-panel-active" : ""}`, children: tab === "view" && profile && /* @__PURE__ */ jsxs("div", { className: "profile-card", children: [
      /* @__PURE__ */ jsxs("div", { className: "profile-header", children: [
        img ? /* @__PURE__ */ jsx("img", { src: img, alt: "", className: "avatar-lg" }) : /* @__PURE__ */ jsx("div", { className: "avatar-lg placeholder", children: profile.fullName[0] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { children: profile.fullName }),
          /* @__PURE__ */ jsx("span", { className: "role-badge student", children: profile.role })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "detail-grid", children: [
        /* @__PURE__ */ jsxs("div", { className: "detail-item detail-item-interactive", children: [
          /* @__PURE__ */ jsx("label", { children: "Email" }),
          /* @__PURE__ */ jsx("span", { children: profile.email })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "detail-item detail-item-interactive", children: [
          /* @__PURE__ */ jsx("label", { children: "Contact Number" }),
          /* @__PURE__ */ jsx("span", { children: profile.contactNumber })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "detail-item detail-item-interactive", children: [
          /* @__PURE__ */ jsx("label", { children: "Status" }),
          /* @__PURE__ */ jsx("span", { className: `status-pill ${profile.status.toLowerCase()}`, children: profile.status })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "detail-item detail-item-interactive", children: [
          /* @__PURE__ */ jsx("label", { children: "Member Since" }),
          /* @__PURE__ */ jsx("span", { children: new Date(profile.createdAt).toLocaleDateString() })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "detail-item detail-item-interactive", children: [
          /* @__PURE__ */ jsx("label", { children: "Last Updated" }),
          /* @__PURE__ */ jsx("span", { children: new Date(profile.updatedAt).toLocaleString() })
        ] })
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "btn btn-primary", onClick: () => setTab("edit"), children: "Edit profile \u2192" })
    ] }) }),
    tab === "edit" && /* @__PURE__ */ jsxs("form", { onSubmit: handleUpdate, className: "card form-card tab-panel-active", children: [
      /* @__PURE__ */ jsx(
        FileDropzone,
        {
          onFile: handleFile,
          preview,
          label: "Update profile picture"
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "form-group", children: [
        /* @__PURE__ */ jsx("label", { children: "Full Name" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            value: editForm.fullName,
            onChange: (e) => setEditForm({ ...editForm, fullName: e.target.value }),
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "form-group", children: [
        /* @__PURE__ */ jsx("label", { children: "Contact Number" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            value: editForm.contactNumber,
            onChange: (e) => setEditForm({ ...editForm, contactNumber: e.target.value }),
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsx("button", { type: "submit", className: "btn btn-primary", disabled: saving, children: saving ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: "btn-spinner" }),
        " Saving..."
      ] }) : "Save Changes" })
    ] }),
    tab === "password" && /* @__PURE__ */ jsxs("form", { onSubmit: handlePassword, className: "card form-card tab-panel-active", children: [
      /* @__PURE__ */ jsxs("div", { className: "form-group password-wrap", children: [
        /* @__PURE__ */ jsx("label", { children: "Current Password" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: showCurrentPwd ? "text" : "password",
            value: pwdForm.currentPassword,
            onChange: (e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value }),
            required: true
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "password-toggle",
            onClick: () => setShowCurrentPwd((s) => !s),
            children: showCurrentPwd ? "\u{1F648}" : "\u{1F441}"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "form-group", children: [
        /* @__PURE__ */ jsx("label", { children: "New Password" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "password",
            value: pwdForm.newPassword,
            onChange: (e) => setPwdForm({ ...pwdForm, newPassword: e.target.value }),
            required: true,
            minLength: 8
          }
        ),
        /* @__PURE__ */ jsx(PasswordStrength, { password: pwdForm.newPassword })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "form-group", children: [
        /* @__PURE__ */ jsx("label", { children: "Confirm New Password" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "password",
            value: pwdForm.confirmPassword,
            onChange: (e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value }),
            required: true
          }
        )
      ] }),
      /* @__PURE__ */ jsx("button", { type: "submit", className: "btn btn-primary", disabled: saving, children: saving ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: "btn-spinner" }),
        " Updating..."
      ] }) : "Change Password" })
    ] })
  ] });
}
export {
  StudentDashboard
};
