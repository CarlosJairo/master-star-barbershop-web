import { MESSAGES } from "@/shared/constants/messages";
import { Button } from "./Button";

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({ message = MESSAGES.GENERIC_ERROR, onRetry }: ErrorStateProps) {
  return (
    <div className="empty-state">
      <p className="empty-state__message">{message}</p>
      <Button onClick={onRetry}>{MESSAGES.RETRY}</Button>
    </div>
  );
}
