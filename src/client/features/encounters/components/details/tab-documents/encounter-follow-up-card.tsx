import {
	CalendarCheck2,
	CalendarPlus,
	CheckCircle2,
	XCircle,
} from "lucide-react";
import { DOCUMENTS_TONE_BADGE_MAP } from "#/client/features/encounters/helpers/encounter-tab-documents.helper";
import { useEncounterFollowUpCard } from "#/client/features/encounters/hooks/use-encounter-follow-up-card";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function EncounterFollowUpCard() {
	const {
		followUp,
		typeMeta,
		statusMeta,
		dueBadge,
		createdAtLabel,
		vetName,
		canBookInAppointments,
		canOpenLinkedAppointment,
		canComplete,
		canCancel,
		appointmentBookSearch,
		appointmentViewSearch,
		openCompleteDialog,
		openCancelDialog,
	} = useEncounterFollowUpCard();

	const TypeBadge = DOCUMENTS_TONE_BADGE_MAP[typeMeta.tone];
	const StatusBadge = DOCUMENTS_TONE_BADGE_MAP[statusMeta.tone];
	const DueBadge = DOCUMENTS_TONE_BADGE_MAP[dueBadge.tone];

	return (
		<Item variant="outline" className="flex-col items-stretch gap-3 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<TypeBadge>{typeMeta.label}</TypeBadge>
						<StatusBadge>{statusMeta.label}</StatusBadge>
						<DueBadge className="tabular-nums">{dueBadge.label}</DueBadge>
						{followUp.linkedAppointmentNumber ? (
							<GhostBadge className="tabular-nums">
								เลขนัด {followUp.linkedAppointmentNumber}
							</GhostBadge>
						) : null}
					</div>

					<p className="text-sm leading-relaxed font-medium text-foreground">
						{followUp.reason}
					</p>

					<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
						ผู้สั่งติดตาม: {vetName} · บันทึกเมื่อ {createdAtLabel}
						{followUp.contactLogNotes
							? ` · บันทึกล่าสุด: ${followUp.contactLogNotes}`
							: ""}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{canBookInAppointments ? (
						<AppButtonLink
							to="/appointments"
							search={appointmentBookSearch}
							size="xs"
							variant="default"
						>
							<CalendarPlus data-icon="inline-start" aria-hidden="true" />
							<span>ลงวัน-เวลานัดในตารางนัด</span>
						</AppButtonLink>
					) : null}

					{canOpenLinkedAppointment ? (
						<AppButtonLink
							to="/appointments"
							search={appointmentViewSearch}
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<CalendarCheck2 data-icon="inline-start" aria-hidden="true" />
							<span>เปิดดูในตารางนัดหมาย</span>
						</AppButtonLink>
					) : null}

					{canComplete ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openCompleteDialog}
						>
							<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกติดตามผลเสร็จสิ้น</span>
						</Button>
					) : null}

					{canCancel ? (
						<Button
							type="button"
							size="xs"
							variant="destructive"
							className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
							onClick={openCancelDialog}
						>
							<XCircle data-icon="inline-start" aria-hidden="true" />
							<span>ยกเลิกการติดตาม</span>
						</Button>
					) : null}
				</div>
			</div>
		</Item>
	);
}
