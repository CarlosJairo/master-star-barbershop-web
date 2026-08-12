import { useState } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import { Alert, Button, Select } from "@/shared/ui";
import type { PaymentMethod } from "@/shared/types/api";
import { PAYMENT_METHODS } from "./api";
import { describeMutationError, usePayAppointment } from "./hooks";

interface PayControlProps {
  appointmentId: string;
  paymentMethod: PaymentMethod;
  onPaid?: () => void;
}

export function PayControl({ appointmentId, paymentMethod, onPaid }: PayControlProps) {
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const payMutation = usePayAppointment();

  if (paymentMethod === "CASH") {
    return <p className="pay-control__note">{MESSAGES.PAYMENT.CASH_NOTE}</p>;
  }

  function handlePay(): void {
    payMutation.mutate({ appointmentId, method }, onPaid ? { onSuccess: onPaid } : undefined);
  }

  return (
    <div className="pay-control">
      <div className="pay-control__row">
        <Select
          id={`pay-method-${appointmentId}`}
          label={MESSAGES.APPOINTMENTS.PAY_METHOD_LABEL}
          value={method}
          onChange={(event) => setMethod(event.target.value as PaymentMethod)}
          disabled={payMutation.isPending}
          options={PAYMENT_METHODS}
        />
        <Button variant="secondary" loading={payMutation.isPending} onClick={handlePay}>
          {MESSAGES.APPOINTMENTS.PAY_BUTTON}
        </Button>
      </div>
      {payMutation.isError ? (
        <Alert variant="error">{describeMutationError(payMutation.error)}</Alert>
      ) : null}
    </div>
  );
}
