import { MESSAGES } from "@/shared/constants/messages";

export function Loader() {
  return (
    <div className="loader" role="status" aria-label={MESSAGES.LOADING}>
      <span className="loader__spinner" aria-hidden="true" />
    </div>
  );
}
