import {
	AlertTriangle,
	CalendarCheck,
	Check,
	Copy,
	Footprints,
	Phone,
	Siren,
} from "lucide-react";
import { useQueueDetailHeader } from "#/client/features/queue/hooks/use-queue-detail-header";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";

export function QueueDetailHeader() {
	const {
		hasEntry,
		queueNumber,
		queueStatus,
		statusLabel,
		priorityLevel,
		priorityLabel,
		entryType,
		entryTypeLabel,
		isEditMode,
		ownerName,
		ownerCode,
		hasValidPhone,
		formattedPhone,
		isPhoneCopied,
		petIdentity,
		handleCopyPhone,
	} = useQueueDetailHeader();

	return (
		<SheetHeader className="gap-2 px-4 pt-6 pr-12 pb-4 text-left sm:px-6 sm:pr-16">
			{hasEntry && petIdentity ? (
				<>
					<div className="flex flex-wrap items-center gap-2">
						<SheetTitle className="font-mono text-lg font-bold tracking-tight tabular-nums sm:text-xl">
							{queueNumber}
						</SheetTitle>

						{queueStatus === "WAITING" || queueStatus === "ON_HOLD" ? (
							<WarningBadge>{statusLabel}</WarningBadge>
						) : null}
						{queueStatus === "CALLED" || queueStatus === "IN_SERVICE" ? (
							<InfoBadge>{statusLabel}</InfoBadge>
						) : null}
						{queueStatus === "COMPLETED" ? (
							<SuccessBadge>{statusLabel}</SuccessBadge>
						) : null}
						{queueStatus === "SKIPPED" ? (
							<GhostBadge>{statusLabel}</GhostBadge>
						) : null}
						{queueStatus === "CANCELLED" ? (
							<NegativeBadge>{statusLabel}</NegativeBadge>
						) : null}

						{priorityLevel === "EMERGENCY" ? (
							<NegativeBadge>
								<Siren aria-hidden="true" />
								<span>{priorityLabel}</span>
							</NegativeBadge>
						) : priorityLevel === "URGENT" ? (
							<WarningBadge>
								<AlertTriangle aria-hidden="true" />
								<span>{priorityLabel}</span>
							</WarningBadge>
						) : (
							<GhostBadge>{priorityLabel}</GhostBadge>
						)}

						{entryType === "APPOINTMENT" ? (
							<InfoBadge>
								<CalendarCheck aria-hidden="true" />
								<span>{entryTypeLabel}</span>
							</InfoBadge>
						) : (
							<GhostBadge>
								<Footprints aria-hidden="true" />
								<span>{entryTypeLabel}</span>
							</GhostBadge>
						)}

						{isEditMode ? <InfoBadge>กำลังแก้ไขข้อมูล</InfoBadge> : null}
					</div>

					<div className="mt-2 flex flex-wrap items-center gap-2">
						<AppSpeciesIcon
							code={petIdentity.speciesGroup}
							className="size-5 shrink-0 text-primary"
						/>
						<span className="text-lg font-bold tracking-tight text-foreground">
							{petIdentity.petName}
						</span>

						{petIdentity.temperament?.requiresCaution ? (
							petIdentity.temperament.tone === "negative" ? (
								<NegativeBadge>
									<AlertTriangle aria-hidden="true" />
									<span>{petIdentity.temperament.label}</span>
								</NegativeBadge>
							) : (
								<WarningBadge>
									<AlertTriangle aria-hidden="true" />
									<span>{petIdentity.temperament.label}</span>
								</WarningBadge>
							)
						) : null}

						{petIdentity.isPendingProfileCompletion ? (
							<WarningBadge>รอเติมข้อมูลทะเบียน</WarningBadge>
						) : null}
					</div>

					<SheetDescription className="text-sm leading-relaxed">
						{petIdentity.demographicsSummary}
						{petIdentity.petCode ? ` · ${petIdentity.petCode}` : ""}
					</SheetDescription>

					<div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
						<span className="font-medium text-foreground">{ownerName}</span>
						{ownerCode ? (
							<span className="font-mono text-muted-foreground">
								({ownerCode})
							</span>
						) : null}
						<span aria-hidden="true" className="text-muted-foreground">
							·
						</span>
						<span className="inline-flex items-center gap-2 font-mono text-foreground tabular-nums">
							<Phone
								className="size-4 text-muted-foreground"
								aria-hidden="true"
							/>
							<span>{formattedPhone}</span>
							{hasValidPhone ? (
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									aria-label={
										isPhoneCopied
											? "คัดลอกเบอร์ติดต่อแล้ว"
											: `คัดลอกเบอร์ติดต่อของ ${ownerName}`
									}
									onClick={handleCopyPhone}
								>
									{isPhoneCopied ? (
										<Check className="text-primary" aria-hidden="true" />
									) : (
										<Copy aria-hidden="true" />
									)}
								</Button>
							) : null}
						</span>
					</div>
				</>
			) : (
				<>
					<SheetTitle>{queueNumber}</SheetTitle>
					<SheetDescription className="text-sm leading-relaxed">
						ตรวจสอบและจัดการข้อมูลคิวตรวจ
					</SheetDescription>
				</>
			)}
		</SheetHeader>
	);
}
