import {
	CalendarClock,
	ClockArrowRight,
	FileText,
	Lock,
	Pencil,
	Stethoscope,
	Tag,
	UsersRoundCollaboration,
} from "lucide-react";
import { useAppointmentDetailInfo } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-info";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemGroup,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function AppointmentDetailInfoCard() {
	const {
		hasAppointment,
		infoView,
		canEditDetails,
		canReschedule,
		canReassignVet,
		isReassignVetDisabled,
		reassignVetDisabledTooltip,
		handleEnterEdit,
		handleOpenReschedule,
		handleOpenReassignVet,
	} = useAppointmentDetailInfo();

	if (!hasAppointment || !infoView) return null;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<FileText className="size-4 text-primary" aria-hidden="true" />
					<span>ข้อมูลนัดหมายและรายการบริการ</span>
				</AppCardTitle>

				{canEditDetails ? (
					<AppCardAction>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleEnterEdit}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<Pencil aria-hidden="true" />
							<span>แก้ไขข้อมูล</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent>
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
								size="sm"
								onClick={handleOpenReschedule}
								className={BUTTON_TRANSLUCENT_HOVER}
							>
								<ClockArrowRight aria-hidden="true" />
								<span>เลื่อนนัด</span>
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
							{infoView.vetLicenseNumber ? (
								<span className="text-xs text-muted-foreground">
									({infoView.vetLicenseNumber})
								</span>
							) : null}
						</div>

						{canReassignVet ? (
							isReassignVetDisabled ? (
								<Tooltip>
									<TooltipTrigger
										render={
											<Button
												type="button"
												variant="ghost"
												size="sm"
												aria-disabled="true"
												className="cursor-not-allowed text-muted-foreground opacity-50 hover:bg-transparent active:translate-y-0"
											>
												<UsersRoundCollaboration aria-hidden="true" />
												<span>เปลี่ยนหมอ</span>
											</Button>
										}
									/>
									<TooltipContent>{reassignVetDisabledTooltip}</TooltipContent>
								</Tooltip>
							) : (
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleOpenReassignVet}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									<UsersRoundCollaboration aria-hidden="true" />
									<span>เปลี่ยนหมอ</span>
								</Button>
							)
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

					<ItemGroup className="gap-2">
						{infoView.services.map((service) => (
							<Item
								key={service.serviceCatalogId}
								variant="muted"
								size="xs"
								className="gap-2 px-3 py-2"
							>
								<ItemContent className="gap-1">
									<div className="flex w-full items-center justify-between gap-2">
										<span className="text-sm font-medium text-foreground">
											{service.serviceNameSnapshot}
										</span>
										<span className="shrink-0 text-xs text-muted-foreground tabular-nums">
											{service.durationMinutes} นาที
										</span>
									</div>
									{service.notes ? (
										<p className="text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
											{service.notes}
										</p>
									) : null}
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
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
			</AppCardContent>
		</AppCard>
	);
}
