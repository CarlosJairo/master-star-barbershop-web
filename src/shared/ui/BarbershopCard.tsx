import type { ReactNode } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import type { Barbershop } from "@/shared/types/api";
import { IconClock, IconMapPin, IconScissors } from "./icons";

interface BarbershopCardProps {
  barbershop: Barbershop;
  footer?: ReactNode;
}

export function BarbershopCard({ barbershop, footer }: BarbershopCardProps) {
  return (
    <article className="barbershop-card">
      {barbershop.profilePhoto ? (
        <img
          src={barbershop.profilePhoto}
          alt={barbershop.name}
          className="barbershop-card__photo"
        />
      ) : (
        <div className="barbershop-card__photo barbershop-card__photo--placeholder">
          <IconScissors size={40} />
        </div>
      )}
      <div className="barbershop-card__body">
        <h2 className="barbershop-card__name">{barbershop.name}</h2>
        <p className="barbershop-card__line">
          <IconMapPin size={16} /> {barbershop.address}, {barbershop.city}
        </p>
        <p className="barbershop-card__line">
          <IconClock size={16} /> {MESSAGES.BARBERSHOPS.SCHEDULE_WEEK}: {barbershop.weekSchedule}
        </p>
        <p className="barbershop-card__line">
          <IconClock size={16} /> {MESSAGES.BARBERSHOPS.SCHEDULE_WEEKEND}:{" "}
          {barbershop.weekendSchedule}
        </p>
        {footer}
      </div>
    </article>
  );
}
