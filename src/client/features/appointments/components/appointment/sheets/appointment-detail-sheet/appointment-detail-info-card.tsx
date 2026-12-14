import {
	CalendarClock,
	FileText,
	Lock,
	Pencil,
	Stethoscope,
	Tag,
	UserCog,
} from "lucide-react";
import { useAppointmentDetailInfo } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-info";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function AppointmentDetailInfoCard() {
	const {
		hasAppointment,
		infoView,
		canEditDetails,
		canReschedule,
		canReassignVet,
		handleEnterEdit,
		handleOpenReschedule,
		handleOpenReassignVet,
	} = useAppointmentDetailInfo();

	if (!hasAppointment || !infoView) return null;

	return (
		<Card size="sm" className="gap-3 rounded-2xl py-4 shadow-none">
			<CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
				<CardTitle className="flex items-center gap-2 text-sm font-semibold">
					<FileText className="size-4 text-primary" aria-hidden="true" />
					<span>ข้อมูลนัดหมายและรายการบริการ</span>
				</CardTitle>

				{canEditDetails ? (
					<CardAction>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleEnterEdit}
							className="gap-1"
						>
							<Pencil className="size-3" aria-hidden="true" />
							<span>แก้ไขข้อมูล</span>
						</Button>
					</CardAction>
				) : null}
			</CardHeader>

			<CardContent className="flex flex-col gap-3 px-4">
				<div className="flex flex-col gap-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex items-center gap-2 text-sm">
							<CalendarClock
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span className="font-medium text-foreground">
								{infoView.dateLabel}
							</span>
							<span className="text-muted-foreground tabular-nums">
								{infoView.timeRangeLabel}
							</span>
							<Badge variant="secondary" className="tabular-nums">
								{infoView.durationMinutes} นาที
							</Badge>
						</div>

						{canReschedule ? (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								onClick={handleOpenReschedule}
							>
								เลื่อนนัด
							</Button>
						) : null}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2">
						<div className="flex items-center gap-2 text-sm">
							<Stethoscope
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span
								className={
									infoView.isUnassignedVet
										? "font-medium text-warning"
										: "font-medium text-foreground"
								}
							>
								{infoView.vetDisplayName}
							</span>
							{infoView.vetSpecialty ? (
								<span className="text-xs text-muted-foreground">
									({infoView.vetSpecialty})
								</span>
							) : null}
						</div>

						{canReassignVet ? (
							<Button
								type="button"
								variant="ghost"
								size="xs"
								onClick={handleOpenReassignVet}
								className="gap-1"
							>
								<UserCog className="size-3" aria-hidden="true" />
								<span>เปลี่ยนหมอ</span>
							</Button>
						) : null}
					</div>

					<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
						<Tag className="size-3 shrink-0" aria-hidden="true" />
						<span>ช่องทางจอง:</span>
						<span className="font-medium text-foreground">
							{infoView.bookingChannelLabel}
						</span>
					</div>
				</div>

				<Separator />

				<div className="flex flex-col gap-1">
					<span className="text-xs font-medium text-muted-foreground">
						เหตุผลการนัดหมาย / อาการเบื้องต้น
					</span>
					<p className="text-sm leading-relaxed text-foreground">
						{infoView.appointmentReason || "— ไม่ได้ระบุรายละเอียด —"}
					</p>
				</div>

				<div className="flex flex-col gap-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-xs font-medium text-muted-foreground">
							บริการที่นัดไว้ ({infoView.services.length} รายการ)
						</span>
						{infoView.totalServiceDuration > 0 ? (
							<Badge variant="ghost" className="tabular-nums">
								เวลารวม {infoView.totalServiceDuration} นาที
							</Badge>
						) : null}
					</div>

					<div className="flex flex-wrap gap-2">
						{infoView.services.map((service) => (
							<Badge
								key={`${service.serviceCatalogId}-${service.serviceCodeSnapshot}`}
								variant="secondary"
								className="gap-2 py-1"
							>
								<span>{service.serviceNameSnapshot}</span>
								<span className="text-xs text-muted-foreground tabular-nums">
									{service.durationMinutes}น.
								</span>
							</Badge>
						))}
					</div>
				</div>

				{infoView.internalNotes ? (
					<>
						<Separator />
						<div className="flex flex-col gap-1 rounded-xl bg-muted/50 p-3">
							<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
								<Lock className="size-3" aria-hidden="true" />
								<span>หมายเหตุภายในคลินิก (ไม่ส่งให้ลูกค้า)</span>
							</span>
							<p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
								{infoView.internalNotes}
							</p>
						</div>
					</>
				) : null}
			</CardContent>
		</Card>
	);
}
