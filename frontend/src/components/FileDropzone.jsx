import { Fragment, useCallback, useId, useState } from 'react';

export function FileDropzone({ onFile, preview, label = 'Profile picture', required }) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file) => {
      if (file && !file.type.startsWith('image/')) return;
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

  return (
    <div
      className={`dropzone ${dragging ? 'dropzone-active' : ''} ${preview ? 'has-preview' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept="image/*"
        onChange={onChange}
        required={required && !preview}
        className="dropzone-input"
        id={inputId}
      />
      <label htmlFor={inputId} className="dropzone-label">
        {preview ? (
          <div className="dropzone-preview-wrap">
            <img src={preview} alt="Selected profile preview" className="dropzone-preview" />
            <span className="dropzone-hint">Click or drag to replace</span>
          </div>
        ) : (
          <Fragment>
            <span className="dropzone-icon" aria-hidden="true">
              +
            </span>
            <span className="dropzone-title">{label}</span>
            <span className="dropzone-hint">Drag and drop or click to browse</span>
            <span className="dropzone-sub">JPG, PNG, GIF, WebP | max 5MB</span>
          </Fragment>
        )}
      </label>
    </div>
  );
}
