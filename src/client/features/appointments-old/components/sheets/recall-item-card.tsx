import {
	CalendarPlus,
	Check,
	Dot,
	Link2,
	PhoneCall,
	ShieldAlert,
	X,
} from "lucide-react";
import { useRecallItemCard } from "#/client/features/appointments-old/hooks/use-recall-sheet";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Input } from "#/client/shared/shadcn/components/ui/input";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function RecallItemCard() {
	const {
		isFollowUp,
		followUp,
		vaccinePlan,
		followUpTypeLabel,
		vaccineCategoryLabel,
		vaccineStatusMeta,
		recommendedDateLabel,
		formattedPhone,
		vetShortName,
		linkedAppointmentNumber,
		isDeceasedOrUnavailable,
		canBook,
		actionMode,
		setActionMode,
		noteInput,
		setNoteInput,
		submitAction,
		handleBook,
		handleOpenLinkedAppointment,
	} = useRecallItemCard();

	const item = followUp ?? vaccinePlan;
	if (!item) return null;

	return (
		<AppCard>
			<AppCardHeader>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<AppSpeciesIcon
							code={item.speciesGroup}
							className="size-4 shrink-0 text-primary"
						/>
						<AppCardTitle>{item.petName}</AppCardTitle>
						<GhostBadge>{item.petCode}</GhostBadge>
					</div>

					{isFollowUp && followUp ? (
						followUp.status === "PENDING" ? (
							<WarningBadge>รอนัดหมาย</WarningBadge>
						) : followUp.status === "SCHEDULED" ? (
							<InfoBadge>นัดหมายแล้ว</InfoBadge>
						) : followUp.status === "COMPLETED" ? (
							<SuccessBadge>เสร็จสิ้น</SuccessBadge>
						) : (
							<GhostBadge>ยกเลิก</GhostBadge>
						)
					) : vaccineStatusMeta ? (
						vaccineStatusMeta.tone === "warning" ? (
							<WarningBadge>{vaccineStatusMeta.label}</WarningBadge>
						) : vaccineStatusMeta.tone === "negative" ? (
							<NegativeBadge>{vaccineStatusMeta.label}</NegativeBadge>
						) : vaccineStatusMeta.tone === "success" ? (
							<SuccessBadge>{vaccineStatusMeta.label}</SuccessBadge>
						) : vaccineStatusMeta.tone === "info" ? (
							<InfoBadge>{vaccineStatusMeta.label}</InfoBadge>
						) : (
							<GhostBadge>{vaccineStatusMeta.label}</GhostBadge>
						)
					) : null}
				</div>

				<AppCardDescription className="flex items-center gap-2">
					<p className="flex items-center">
						<span>{item.ownerName}</span>
						<Dot />
						<span className="tabular-nums">{formattedPhone}</span>
					</p>
					{!item.ownerAppointmentConsent ? (
						<GhostBadge>
							<ShieldAlert aria-hidden="true" />
							<span>งดข้อความอัตโนมัติ (โทรเท่านั้น)</span>
						</GhostBadge>
					) : null}
				</AppCardDescription>
			</AppCardHeader>

			<AppCardContent>
				<div className="flex flex-col gap-2 text-sm leading-relaxed">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary">
							{isFollowUp ? followUpTypeLabel : vaccineCategoryLabel}
						</Badge>
						<span className="font-medium text-foreground tabular-nums">
							กำหนด {recommendedDateLabel}
						</span>
						{vetShortName ? (
							<span className="text-muted-foreground">· {vetShortName}</span>
						) : null}
					</div>

					<p className="text-foreground">
						{followUp
							? followUp.reason
							: vaccinePlan
								? `${vaccinePlan.itemName}${vaccinePlan.doseSequence ? ` (${vaccinePlan.doseSequence})` : ""} — ${vaccinePlan.targetDiseases}`
								: ""}
					</p>

					{item.contactLogNotes ? (
						<p className="text-xs text-muted-foreground">
							บันทึกการติดตาม: {item.contactLogNotes}
						</p>
					) : null}
				</div>

				{actionMode ? (
					<div className="flex flex-col gap-2 rounded-xl bg-muted/50 p-2">
						<Input
							value={noteInput}
							onChange={(e) => setNoteInput(e.target.value)}
							placeholder={
								actionMode === "CONTACT_LOG"
									? "บันทึกผลการโทรติดต่อลูกค้า..."
									: actionMode === "SKIP_VACCINE"
										? "ระบุเหตุผลในการข้ามวัคซีนรอบนี้..."
										: "ระบุเหตุผลการยกเลิกการติดตามนัด..."
							}
						/>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => {
									setActionMode(null);
									setNoteInput("");
								}}
							>
								<X data-icon="inline-start" aria-hidden="true" />
								<span>ยกเลิก</span>
							</Button>
							<Button
								type="button"
								size="sm"
								disabled={noteInput.trim().length === 0}
								onClick={submitAction}
							>
								<Check data-icon="inline-start" aria-hidden="true" />
								<span>บันทึก</span>
							</Button>
						</div>
					</div>
				) : null}

				<Separator />

				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						{isFollowUp && followUp?.status === "PENDING" ? (
							<>
								<Button
									type="button"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_CLASSNAME}
									size="sm"
									onClick={() => setActionMode("CONTACT_LOG")}
								>
									<PhoneCall data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกโทร</span>
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => setActionMode("CANCEL_FOLLOW_UP")}
								>
									ยกเลิกนัดซ้ำ
								</Button>
							</>
						) : null}

						{!isFollowUp && canBook ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => setActionMode("SKIP_VACCINE")}
							>
								ข้ามรอบนี้
							</Button>
						) : null}
					</div>

					{linkedAppointmentNumber ? (
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleOpenLinkedAppointment}
						>
							<Link2 data-icon="inline-start" aria-hidden="true" />
							<span className="font-mono">{linkedAppointmentNumber}</span>
						</Button>
					) : isDeceasedOrUnavailable ? (
						<GhostBadge>สัตว์เลี้ยงไม่อยู่ในสถานะปกติ</GhostBadge>
					) : canBook ? (
						<Button type="button" size="sm" onClick={handleBook}>
							<CalendarPlus data-icon="inline-start" aria-hidden="true" />
							<span>จองนัดหมาย</span>
						</Button>
					) : null}
				</div>
			</AppCardContent>
		</AppCard>
	);
}
