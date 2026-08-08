import { useRef, useState } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import { fileToDataUrl } from "@/shared/lib/images";
import { Button } from "./Button";
import { IconUser } from "./icons";

interface ImageUploadProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | undefined;
  previewAlt?: string;
}

export function ImageUpload({ label, value, onChange, error, previewAlt }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [readError, setReadError] = useState<string | null>(null);

  async function handleFile(file: File | undefined): Promise<void> {
    setReadError(null);
    if (!file) return;
    try {
      onChange(await fileToDataUrl(file));
    } catch (err) {
      setReadError(err instanceof Error ? err.message : MESSAGES.VALIDATION.IMAGE_READ_ERROR);
    }
  }

  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="image-upload">
        {value ? (
          <img className="image-upload__preview" src={value} alt={previewAlt ?? label} />
        ) : (
          <div className="image-upload__placeholder" aria-hidden="true">
            <IconUser size={32} />
          </div>
        )}
        <div className="image-upload__controls">
          <input
            ref={inputRef}
            className="image-upload__input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
            {MESSAGES.IMAGE_UPLOAD.CHOOSE}
          </Button>
          {value ? (
            <Button type="button" variant="ghost" onClick={() => onChange("")}>
              {MESSAGES.IMAGE_UPLOAD.REMOVE}
            </Button>
          ) : null}
        </div>
      </div>
      {readError || error ? <p className="field__error">{readError ?? error}</p> : null}
    </div>
  );
}
