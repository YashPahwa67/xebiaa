import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useState } from "react";
function FileDropzone({ onFile, preview, label = "Profile picture", required }) {
  const [dragging, setDragging] = useState(false);
  const handleFile = useCallback(
    (file) => {
      if (file && !file.type.startsWith("image/")) return;
      onFile(file);
    },
    [onFile]
  );
  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };
  const onChange = (e) => {
    handleFile(e.target.files?.[0] || null);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: `dropzone ${dragging ? "dropzone-active" : ""} ${preview ? "has-preview" : ""}`,
      onDragOver: (e) => {
        e.preventDefault();
        setDragging(true);
      },
      onDragLeave: () => setDragging(false),
      onDrop,
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "file",
            accept: "image/*",
            onChange,
            required: required && !preview,
            className: "dropzone-input",
            id: "dropzone-file"
          }
        ),
        /* @__PURE__ */ jsx("label", { htmlFor: "dropzone-file", className: "dropzone-label", children: preview ? /* @__PURE__ */ jsxs("div", { className: "dropzone-preview-wrap", children: [
          /* @__PURE__ */ jsx("img", { src: preview, alt: "Preview", className: "dropzone-preview" }),
          /* @__PURE__ */ jsx("span", { className: "dropzone-hint", children: "Click or drag to replace" })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { className: "dropzone-icon", children: "\u{1F4F7}" }),
          /* @__PURE__ */ jsx("span", { className: "dropzone-title", children: label }),
          /* @__PURE__ */ jsx("span", { className: "dropzone-hint", children: "Drag & drop or click to browse" }),
          /* @__PURE__ */ jsx("span", { className: "dropzone-sub", children: "JPG, PNG, GIF, WebP \xB7 max 5MB" })
        ] }) })
      ]
    }
  );
}
export {
  FileDropzone
};
