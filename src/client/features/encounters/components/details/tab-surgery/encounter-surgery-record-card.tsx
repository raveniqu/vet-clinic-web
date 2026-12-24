import {
	Activity,
	Ambulance,
	BedDouble,
	CheckCircle2,
	FileEdit,
	FileText,
	XCircle,
} from "lucide-react";
import { EncounterAnesthesiaLogsTable } from "#/client/features/encounters/components/details/tab-surgery/encounter-anesthesia-logs-table";
import { SURGERY_TONE_BADGE_MAP } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { useEncounterSurgeryRecordCard } from "#/client/features/encounters/hooks/use-encounter-surgery-record-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
} from "#/client/shared/components/app-badge";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item } from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function EncounterSurgeryRecordCard() {
	const {
		surgery,
		isHighlighted,
		statusMeta,
		categoryLabel,
		anesthesiaLabel,
		priceLabel,
		startedAtLabel,
		endedClockLabel,
		canEditNotes,
		canMoveToRecovery,
		canDischargeOrReferOrCancel,
		canRecordMonitoring,
		isMovingToRecovery,
		openEditNotes,
		openAddMonitoringLog,
		moveToRecovery,
		openDischarge,
		openReferral,
		openCancel,
		openDocumentsTab,
	} = useEncounterSurgeryRecordCard();

	const StatusBadge = SURGERY_TONE_BADGE_MAP[statusMeta.tone];

	return (
		<Item
			variant={isHighlighted ? "muted" : "outline"}
			className="flex-col items-stretch gap-4 p-4"
		>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{surgery.surgeryNumber}
						</span>
						<span className="text-sm font-semibold text-foreground">
							{surgery.procedureName}
						</span>
						<GhostBadge>{categoryLabel}</GhostBadge>
						<InfoBadge>{anesthesiaLabel}</InfoBadge>
						<StatusBadge>{statusMeta.label}</StatusBadge>
						{surgery.treatmentConsentNumber ? (
							<GhostBadge className="tabular-nums">
								อ้างอิง {surgery.treatmentConsentNumber}
							</GhostBadge>
						) : null}
						{isHighlighted ? <InfoBadge>รายการที่เปิดนำทางมา</InfoBadge> : null}
					</div>

					<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
						รายการบริการ: {surgery.serviceNameSnapshot} ({priceLabel}) ·
						สัตวแพทย์ผู้ทำหัตถการ: {surgery.leadVeterinarianName}
						{surgery.assistantStaffName
							? ` · ผู้ช่วยผ่าตัด: ${surgery.assistantStaffName}`
							: ""}
						{` · เริ่ม ${startedAtLabel} – สิ้นสุด ${endedClockLabel}`}
					</p>

					{surgery.anestheticAgentsUsed ? (
						<p className="text-sm leading-relaxed text-foreground">
							ยาและสารระงับความรู้สึก: {surgery.anestheticAgentsUsed}
						</p>
					) : null}

					{surgery.operativeFindings ? (
						<p className="text-sm leading-relaxed text-foreground">
							สิ่งที่ตรวจพบระหว่างผ่าตัด: {surgery.operativeFindings}
						</p>
					) : null}

					{surgery.complications ? (
						<p className="text-sm leading-relaxed text-destructive">
							ภาวะแทรกซ้อนที่พบ: {surgery.complications}
						</p>
					) : null}

					{surgery.recoverySummary ? (
						<p className="text-sm leading-relaxed text-foreground">
							บันทึกอาการช่วงพักฟื้น: {surgery.recoverySummary}
						</p>
					) : null}

					{surgery.homeCareInstructions ? (
						<p className="text-xs leading-relaxed text-muted-foreground">
							คำแนะนำการดูแลที่บ้าน: {surgery.homeCareInstructions}
						</p>
					) : null}

					{surgery.surgeryStatus === "REFERRED" &&
					surgery.referredHospitalName ? (
						<div className="flex flex-wrap items-center gap-2">
							<NegativeBadge>
								ส่งต่อ: {surgery.referredHospitalName}
							</NegativeBadge>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={openDocumentsTab}
							>
								<FileText data-icon="inline-start" aria-hidden="true" />
								<span>ดูเอกสารส่งตัวในแท็บเอกสาร</span>
							</Button>
						</div>
					) : null}

					{surgery.surgeryStatus === "CANCELLED" &&
					surgery.cancellationReason ? (
						<p className="text-xs leading-relaxed text-destructive">
							เหตุผลการยกเลิก: {surgery.cancellationReason}
						</p>
					) : null}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{canEditNotes ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openEditNotes}
						>
							<FileEdit data-icon="inline-start" aria-hidden="true" />
							<span>แก้ไขบันทึกผ่าตัด</span>
						</Button>
					) : null}

					{canMoveToRecovery ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isMovingToRecovery}
							onClick={moveToRecovery}
						>
							<BedDouble data-icon="inline-start" aria-hidden="true" />
							<span>ย้ายสู่ช่วงพักฟื้น</span>
						</Button>
					) : null}

					{canDischargeOrReferOrCancel ? (
						<>
							<Button type="button" size="xs" onClick={openDischarge}>
								<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
								<span>จำหน่ายกลับบ้าน</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={openReferral}
							>
								<Ambulance data-icon="inline-start" aria-hidden="true" />
								<span>ส่งต่อโรงพยาบาลสัตว์</span>
							</Button>
							<Button
								type="button"
								size="xs"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
								onClick={openCancel}
							>
								<XCircle data-icon="inline-start" aria-hidden="true" />
								<span>ยกเลิก</span>
							</Button>
						</>
					) : null}
				</div>
			</div>

			<Separator />

			<div className="flex flex-col gap-3">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
						<Activity className="size-4 text-primary" aria-hidden="true" />
						<span>ตารางเฝ้าระวังสัญญาณชีพระหว่างวางยาสลบและพักฟื้น</span>
					</h4>

					{canRecordMonitoring ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openAddMonitoringLog}
						>
							<span>บันทึกค่าเฝ้าระวัง</span>
						</Button>
					) : null}
				</div>

				<EncounterAnesthesiaLogsTable />
			</div>
		</Item>
	);
}
