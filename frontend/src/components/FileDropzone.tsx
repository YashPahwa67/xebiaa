import { useCallback, useState, DragEvent, ChangeEvent } from 'react';

interface FileDropzoneProps {
  onFile: (file: File | null) => void;
  preview?: string | null;
  label?: string;
  required?: boolean;
}

export function FileDropzone({ onFile, preview, label = 'Profile picture', required }: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file: File | null) => {
      if (file && !file.type.startsWith('image/')) return;
      onFile(file);
    },
    [onFile]
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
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
        id="dropzone-file"
      />
      <label htmlFor="dropzone-file" className="dropzone-label">
        {preview ? (
          <div className="dropzone-preview-wrap">
            <img src={preview} alt="Preview" className="dropzone-preview" />
            <span className="dropzone-hint">Click or drag to replace</span>
          </div>
        ) : (
          <>
            <span className="dropzone-icon">📷</span>
            <span className="dropzone-title">{label}</span>
            <span className="dropzone-hint">Drag & drop or click to browse</span>
            <span className="dropzone-sub">JPG, PNG, GIF, WebP · max 5MB</span>
          </>
        )}
      </label>
    </div>
  );
}
