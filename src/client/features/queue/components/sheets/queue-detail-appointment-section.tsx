import { CalendarCheck, ExternalLink } from "lucide-react";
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
import { AppButtonLink } from "#/client/shared/components/app-link";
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
			<div className="flex flex-wrap items-center justify-between gap-2">
				<AppFieldLegend>
					<CalendarCheck aria-hidden="true" />
					<span>ข้อมูลนัดหมายและบริการที่จอง</span>
				</AppFieldLegend>

				{appointment.appointmentId ? (
					<AppButtonLink
						to="/appointments"
						search={{
							appointmentId: appointment.appointmentId,
							date: appointment.appointmentDate,
							view: "calendar",
						}}
						variant="outline"
						size="sm"
					>
						<ExternalLink data-icon="inline-start" aria-hidden="true" />
						<span>ดูในตารางนัดหมาย</span>
					</AppButtonLink>
				) : null}
			</div>

			<dl className="grid grid-cols-1 gap-4 px-2 text-sm sm:grid-cols-3">
				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">รหัสนัดหมายและประเภท</dt>
					<dd className="font-mono font-medium text-foreground">
						{appointment.appointmentNumber}
					</dd>
					<dd className="leading-relaxed text-muted-foreground">
						{appointment.appointmentTypeLabel}
					</dd>
				</div>

				<div className="flex flex-col gap-2">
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

				<div className="flex flex-col gap-2">
					<dt className="text-muted-foreground">ช่องทางติดต่อจอง</dt>
					<dd className="leading-relaxed font-medium text-foreground">
						{appointment.bookingChannelLabel}
					</dd>
				</div>
			</dl>

			<Separator />

			<div className="flex flex-col gap-2 px-2">
				<div className="flex items-center justify-between gap-2 text-sm">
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
							className="gap-4 rounded-2xl px-4 py-2"
						>
							<ItemContent className="gap-2">
								<ItemTitle className="text-sm font-medium">
									{service.serviceNameSnapshot}
								</ItemTitle>
								<ItemDescription className="font-mono text-sm">
									{service.serviceCodeSnapshot}
								</ItemDescription>
							</ItemContent>
							<span className="text-sm font-medium text-muted-foreground tabular-nums">
								{service.durationMinutes} นาที
							</span>
						</Item>
					))}
				</ItemGroup>
			</div>

			{appointment.internalNotes ? (
				<p className="px-2 text-sm leading-relaxed text-muted-foreground">
					หมายเหตุตอนจอง: {appointment.internalNotes}
				</p>
			) : null}
		</AppFieldSet>
	);
}
