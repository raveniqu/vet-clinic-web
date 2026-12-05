import { Check, Plus, Sparkles } from "lucide-react";
import { useBookingServiceFastPath } from "#/client/features/appointments/hooks/use-booking-service-fast-path";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function BookingServiceFastPath() {
	const { hasDraft, sectionCaption, fastPathItems, toggleService } =
		useBookingServiceFastPath();

	if (!hasDraft || fastPathItems.length === 0) return null;

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center gap-2 text-sm text-muted-foreground">
				<Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
				<span>{sectionCaption}</span>
			</div>

			<div className="flex flex-wrap gap-2">
				{fastPathItems.map((item) => (
					<Button
						key={item.serviceCatalogId}
						type="button"
						size="sm"
						variant={item.isSelected ? "default" : "outline"}
						aria-pressed={item.isSelected}
						onClick={() => toggleService(item.serviceCatalogId)}
						className="h-auto min-h-10 gap-2 py-2 text-left whitespace-normal"
					>
						{item.isSelected ? (
							<Check data-icon="inline-start" aria-hidden="true" />
						) : (
							<Plus data-icon="inline-start" aria-hidden="true" />
						)}
						<span>{item.serviceName}</span>
						{item.matchRole === "COMPANION" ? (
							<Badge variant="secondary" className="shrink-0">
								ประกอบ
							</Badge>
						) : null}
						<Badge variant="secondary" className="shrink-0 tabular-nums">
							{item.durationMinutes} น.
						</Badge>
					</Button>
				))}
			</div>
		</div>
	);
}
