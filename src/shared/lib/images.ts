import { MESSAGES } from "@/shared/constants/messages";

export const IMAGE_MAX_BYTES = 5_000_000;
export const IMAGE_MAX_CHARS = 7_000_000;

export function isImageDataUrl(value: string): boolean {
  return value === "" || (value.startsWith("data:image/") && value.length <= IMAGE_MAX_CHARS);
}

export function fileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error(MESSAGES.VALIDATION.IMAGE_INVALID_TYPE));
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return Promise.reject(new Error(MESSAGES.VALIDATION.IMAGE_TOO_LARGE));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(MESSAGES.VALIDATION.IMAGE_READ_ERROR));
      }
    };
    reader.onerror = () => reject(new Error(MESSAGES.VALIDATION.IMAGE_READ_ERROR));
    reader.readAsDataURL(file);
  });
}
