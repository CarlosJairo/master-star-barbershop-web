import { formatPrice } from "@/shared/lib/format";
import type { Service } from "@/shared/types/api";

interface ServicePickerProps {
  services: Service[];
  selectedIds: string[];
  onToggle: (serviceId: string) => void;
  showPrice?: boolean;
}

export function ServicePicker({
  services,
  selectedIds,
  onToggle,
  showPrice = true,
}: ServicePickerProps) {
  return (
    <div className="schedule__services">
      {services.map((service) => {
        const selected = selectedIds.includes(service.id);
        return (
          <button
            key={service.id}
            type="button"
            className={["schedule__service", selected ? "schedule__service--selected" : ""]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onToggle(service.id)}
            aria-pressed={selected}
          >
            <span className="schedule__service-name">{service.name}</span>
            {showPrice ? (
              <span className="schedule__service-price">{formatPrice(service.price)}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
