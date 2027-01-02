import {
	CalendarClock,
	Mail,
	MessageCircle,
	Pencil,
	Phone,
	UserRound,
} from "lucide-react";
import { useAppointmentDetailHeader } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-header";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";

export function AppointmentDetailSheetHeader() {
	const { hasAppointment, viewModel } = useAppointmentDetailHeader();

	if (!hasAppointment || !viewModel) {
		return (
			<AppSheetHeader className="px-6 pt-6 pb-4">
				<AppSheetTitle icon={CalendarClock}>รายละเอียดนัดหมาย</AppSheetTitle>
				<AppSheetDescription>ข้อมูลรายละเอียดการนัดหมาย</AppSheetDescription>
			</AppSheetHeader>
		);
	}

	return (
		<AppSheetHeader className="gap-3 bg-background px-6 pt-6 pb-4">
			<div className="flex flex-wrap items-center gap-2 pr-8">
				<span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
					<CalendarClock className="size-3 shrink-0" aria-hidden="true" />
					<span>{viewModel.appointmentNumber}</span>
				</span>

				{viewModel.bookingMeta.tone === "warning" ? (
					<WarningBadge>{viewModel.bookingMeta.label}</WarningBadge>
				) : viewModel.bookingMeta.tone === "info" ? (
					<InfoBadge>{viewModel.bookingMeta.label}</InfoBadge>
				) : viewModel.bookingMeta.tone === "success" ? (
					<SuccessBadge>{viewModel.bookingMeta.label}</SuccessBadge>
				) : viewModel.bookingMeta.tone === "negative" ? (
					<NegativeBadge>{viewModel.bookingMeta.label}</NegativeBadge>
				) : (
					<GhostBadge>{viewModel.bookingMeta.label}</GhostBadge>
				)}

				{viewModel.isWaitingResults ? (
					<WarningBadge>รอผลตรวจ</WarningBadge>
				) : null}

				{viewModel.priorityLevel === "EMERGENCY" ? (
					<NegativeBadge>{viewModel.priorityLabel}</NegativeBadge>
				) : viewModel.priorityLevel === "URGENT" ? (
					<WarningBadge>{viewModel.priorityLabel}</WarningBadge>
				) : null}

				{viewModel.isEditMode ? (
					<InfoBadge>
						<Pencil className="size-3" aria-hidden="true" />
						<span>โหมดแก้ไขข้อมูล</span>
					</InfoBadge>
				) : null}
			</div>

			<div className="flex flex-col gap-2">
				<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
					<AppSheetTitle
						icon={UserRound}
						className="leading-tight font-semibold text-foreground"
					>
						<span>{viewModel.ownerName}</span>

						{viewModel.hasValidLineId || viewModel.hasValidEmail ? (
							<SuccessBadge>
								{viewModel.hasValidLineId ? (
									<span className="inline-flex items-center gap-1">
										<MessageCircle
											className="size-3 shrink-0"
											aria-hidden="true"
										/>
										<span>{viewModel.ownerLineId}</span>
									</span>
								) : null}

								{viewModel.hasValidEmail ? (
									<span className="inline-flex min-w-0 items-center gap-1">
										<Mail className="size-3 shrink-0" aria-hidden="true" />
										<span className="break-all">{viewModel.ownerEmail}</span>
									</span>
								) : null}
							</SuccessBadge>
						) : null}
					</AppSheetTitle>

					{viewModel.hasValidPhone ? (
						<span className="inline-flex shrink-0 items-center gap-2 text-lg font-semibold text-foreground tabular-nums sm:text-xl">
							<Phone
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							<span>{viewModel.formattedPhone}</span>
						</span>
					) : null}
				</div>

				<AppSheetDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
					<span className="inline-flex flex-wrap items-center gap-2">
						<AppSpeciesIcon
							code={viewModel.speciesGroup}
							className="size-4 shrink-0 text-primary"
						/>
						<span className="font-medium text-foreground">
							{viewModel.petName}
						</span>
						{viewModel.petDemographicsSummary ? (
							<span className="text-muted-foreground">
								· {viewModel.petDemographicsSummary}
							</span>
						) : null}
					</span>

					{viewModel.temperamentMeta.requiresCaution ? (
						viewModel.temperamentMeta.tone === "negative" ? (
							<NegativeBadge>{viewModel.temperamentMeta.label}</NegativeBadge>
						) : (
							<WarningBadge>{viewModel.temperamentMeta.label}</WarningBadge>
						)
					) : null}

					{viewModel.hasAbnormalPetStatus ? (
						<NegativeBadge>
							สถานะสัตว์: {viewModel.petStatusMeta.label}
						</NegativeBadge>
					) : null}
				</AppSheetDescription>
			</div>

			<div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 text-sm text-foreground">
				<CalendarClock
					className="size-4 shrink-0 text-primary"
					aria-hidden="true"
				/>
				{viewModel.isWalkIn ? (
					<>
						<GhostBadge>Walk-in</GhostBadge>
						<span className="text-muted-foreground">·</span>
					</>
				) : null}
				<span className="font-medium">{viewModel.dateLabel}</span>
				<span className="tabular-nums">{viewModel.timeRangeLabel}</span>
				<Badge variant="secondary" className="tabular-nums">
					{viewModel.durationMinutes} นาที
				</Badge>
				{viewModel.linkedEncounterNumber ? (
					<>
						<span className="text-muted-foreground">·</span>
						<span className="text-xs text-muted-foreground tabular-nums">
							เวชระเบียน {viewModel.linkedEncounterNumber}
						</span>
					</>
				) : null}
			</div>
		</AppSheetHeader>
	);
}
