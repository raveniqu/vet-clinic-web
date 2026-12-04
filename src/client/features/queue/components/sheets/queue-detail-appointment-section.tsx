import { CalendarCheck } from "lucide-react";
import { useQueueDetailAppointmentSection } from "#/client/features/queue/hooks/use-queue-detail-sections";
import {
	InfoBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function QueueDetailAppointmentSection() {
	const { isVisible, appointment } = useQueueDetailAppointmentSection();

	if (!isVisible || !appointment) {
		return null;
	}

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<CalendarCheck aria-hidden="true" />
				<span>ข้อมูลนัดหมายและบริการที่จอง</span>
			</AppFieldLegend>

			<dl className="grid grid-cols-1 gap-3 px-1 text-xs sm:grid-cols-3">
				<div className="flex flex-col gap-0.5">
					<dt className="text-muted-foreground">รหัสนัดหมายและประเภท</dt>
					<dd className="font-mono font-medium text-foreground">
						{appointment.appointmentNumber}
					</dd>
					<dd className="text-muted-foreground">
						{appointment.appointmentTypeLabel}
					</dd>
				</div>

				<div className="flex flex-col gap-1">
					<dt className="text-muted-foreground">ช่วงเวลานัด</dt>
					<dd className="font-medium text-foreground tabular-nums">
						{appointment.timeRangeLabel}
					</dd>
					<dd>
						{appointment.arrivalVariance.tone === "success" ? (
							<SuccessBadge>{appointment.arrivalVariance.label}</SuccessBadge>
						) : null}
						{appointment.arrivalVariance.tone === "info" ? (
							<InfoBadge>{appointment.arrivalVariance.label}</InfoBadge>
						) : null}
						{appointment.arrivalVariance.tone === "warning" ? (
							<WarningBadge>{appointment.arrivalVariance.label}</WarningBadge>
						) : null}
					</dd>
				</div>

				<div className="flex flex-col gap-0.5">
					<dt className="text-muted-foreground">ช่องทางติดต่อจอง</dt>
					<dd className="font-medium text-foreground">
						{appointment.bookingChannelLabel}
					</dd>
				</div>
			</dl>

			<Separator />

			<div className="flex flex-col gap-2 px-1">
				<div className="flex items-center justify-between gap-2 text-xs">
					<span className="font-medium text-muted-foreground">
						รายการบริการที่จองล่วงหน้า
					</span>
					<span className="font-medium text-foreground tabular-nums">
						รวม {appointment.totalDurationMinutes} นาที
					</span>
				</div>

				<ItemGroup className="gap-2">
					{appointment.services.map((service) => (
						<Item
							key={service.serviceCatalogId}
							variant="muted"
							size="xs"
							className="rounded-2xl"
						>
							<ItemContent>
								<ItemTitle className="text-xs font-medium">
									{service.serviceNameSnapshot}
								</ItemTitle>
								<ItemDescription className="font-mono text-xs">
									{service.serviceCodeSnapshot}
								</ItemDescription>
							</ItemContent>
							<span className="text-xs font-medium text-muted-foreground tabular-nums">
								{service.durationMinutes} นาที
							</span>
						</Item>
					))}
				</ItemGroup>
			</div>

			{appointment.internalNotes ? (
				<p className="px-1 text-xs leading-relaxed text-muted-foreground">
					หมายเหตุตอนจอง: {appointment.internalNotes}
				</p>
			) : null}
		</AppFieldSet>
	);
}
