import {
	CalendarClock,
	Check,
	Copy,
	Mail,
	MessageCircle,
	Pencil,
	Phone,
	ShieldAlert,
	ShieldCheck,
	Stethoscope,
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
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppointmentDetailSheetHeader() {
	const isMobile = useIsMobile();
	const {
		hasAppointment,
		viewModel,
		isPhoneCopied,
		isLineIdCopied,
		isEmailCopied,
		handleCopyPhone,
		handleCopyLineId,
		handleCopyEmail,
	} = useAppointmentDetailHeader();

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
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex min-w-0 flex-wrap items-center gap-2">
					<AppSheetTitle icon={CalendarClock} className="font-mono">
						{viewModel.appointmentNumber}
					</AppSheetTitle>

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

					<Badge variant="outline" className="gap-2">
						<span
							className={`size-2 shrink-0 rounded-full ${viewModel.typeMeta.badgeDotClass}`}
							aria-hidden="true"
						/>
						<span>{viewModel.typeMeta.label}</span>
					</Badge>

					{viewModel.isEditMode ? (
						<InfoBadge>
							<Pencil className="size-3" aria-hidden="true" />
							<span>โหมดแก้ไขข้อมูล</span>
						</InfoBadge>
					) : null}
				</div>
			</div>

			<div className="flex flex-col gap-1">
				<div className="flex flex-wrap items-center gap-2">
					<AppSpeciesIcon
						code={viewModel.speciesGroup}
						className="size-4 shrink-0 text-primary"
					/>
					<span className="text-base font-semibold text-foreground">
						{viewModel.petName}
					</span>
					<span className="font-mono text-xs text-muted-foreground">
						({viewModel.petCode})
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
				</div>

				<AppSheetDescription className="text-sm leading-relaxed">
					{viewModel.petDemographicsSummary}
				</AppSheetDescription>
			</div>

			<div className="flex flex-col gap-2 text-sm text-muted-foreground">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<span className="font-medium text-foreground">
							เจ้าของ: {viewModel.ownerName}
						</span>
						<span className="font-mono">({viewModel.ownerCode})</span>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						{viewModel.ownerAppointmentConsent ? (
							<SuccessBadge>
								<ShieldCheck className="size-3" aria-hidden="true" />
								<span>รับแจ้งเตือนอัตโนมัติ</span>
							</SuccessBadge>
						) : (
							<WarningBadge>
								<ShieldAlert className="size-3" aria-hidden="true" />
								<span>ไม่รับแจ้งเตือนอัตโนมัติ</span>
							</WarningBadge>
						)}
					</div>
				</div>

				{viewModel.hasValidPhone ||
				viewModel.hasValidLineId ||
				viewModel.hasValidEmail ? (
					<div className="flex flex-wrap items-center gap-1">
						{viewModel.hasValidPhone ? (
							<Button
								type="button"
								variant="ghost"
								size={isMobile ? "xs" : "sm"}
								onClick={handleCopyPhone}
								aria-label={`คัดลอกเบอร์โทร ${viewModel.formattedPhone}`}
								className="gap-1 font-mono tabular-nums"
							>
								{isPhoneCopied ? (
									<Check className="size-3 text-primary" aria-hidden="true" />
								) : (
									<Phone
										className="size-3 text-muted-foreground"
										aria-hidden="true"
									/>
								)}
								<span>{viewModel.formattedPhone}</span>
								<Copy className="size-3 opacity-60" aria-hidden="true" />
							</Button>
						) : null}

						{viewModel.hasValidLineId ? (
							<Button
								type="button"
								variant="ghost"
								size={isMobile ? "xs" : "sm"}
								onClick={handleCopyLineId}
								aria-label={`คัดลอก LINE ID ${viewModel.ownerLineId}`}
								title={viewModel.ownerLineId}
								className="gap-1 font-mono"
							>
								{isLineIdCopied ? (
									<Check className="size-3 text-primary" aria-hidden="true" />
								) : (
									<MessageCircle
										className="size-3 text-muted-foreground"
										aria-hidden="true"
									/>
								)}
								<span className="max-w-36 truncate">
									{viewModel.ownerLineId}
								</span>
								<Copy className="size-3 opacity-60" aria-hidden="true" />
							</Button>
						) : null}

						{viewModel.hasValidEmail ? (
							<Button
								type="button"
								variant="ghost"
								size={isMobile ? "xs" : "sm"}
								onClick={handleCopyEmail}
								aria-label={`คัดลอกอีเมล ${viewModel.ownerEmail}`}
								title={viewModel.ownerEmail}
								className="gap-1"
							>
								{isEmailCopied ? (
									<Check className="size-3 text-primary" aria-hidden="true" />
								) : (
									<Mail
										className="size-3 text-muted-foreground"
										aria-hidden="true"
									/>
								)}
								<span className="max-w-48 truncate">
									{viewModel.ownerEmail}
								</span>
								<Copy className="size-3 opacity-60" aria-hidden="true" />
							</Button>
						) : null}
					</div>
				) : null}
			</div>

			<div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 text-sm text-foreground">
				<CalendarClock
					className="size-4 shrink-0 text-primary"
					aria-hidden="true"
				/>
				<span className="font-medium">{viewModel.dateLabel}</span>
				<span className="tabular-nums">{viewModel.timeRangeLabel}</span>
				<span className="text-muted-foreground">·</span>
				<Stethoscope
					className="size-3 shrink-0 text-muted-foreground"
					aria-hidden="true"
				/>
				<span>{viewModel.vetShortName}</span>
				{viewModel.linkedQueueNumber ? (
					<>
						<span className="text-muted-foreground">·</span>
						<Badge variant="secondary" className="font-mono tabular-nums">
							คิว {viewModel.linkedQueueNumber}
						</Badge>
					</>
				) : null}
			</div>
		</AppSheetHeader>
	);
}
