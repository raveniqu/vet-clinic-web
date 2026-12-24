import {
	CheckCircle2,
	ClipboardCheck,
	FlaskConical,
	Microscope,
	TestTubes,
	XCircle,
} from "lucide-react";
import { EncounterDiagnosticAttachmentsBar } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostic-attachments-bar";
import { EncounterDiagnosticResultsTable } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostic-results-table";
import { DIAGNOSTIC_TONE_BADGE_MAP } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { useEncounterDiagnosticOrderCard } from "#/client/features/encounters/hooks/use-encounter-diagnostic-order-card";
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

export function EncounterDiagnosticOrderCard() {
	const {
		order,
		isHighlighted,
		isClosedEncounter,
		executionModeMeta,
		statusMeta,
		typeLabel,
		hasCriticalFlag,
		unitPriceLabel,
		orderedAtLabel,
		reviewedAtLabel,
		canAdvanceToSpecimenCollected,
		canAdvanceToInProgress,
		canEditResults,
		canReviewOrder,
		canCancelOrder,
		editResultActionLabel,
		isAdvancing,
		advanceToSpecimenCollected,
		advanceToInProgress,
		openEditResults,
		openReview,
		openCancel,
	} = useEncounterDiagnosticOrderCard();

	const ExecutionBadge = DIAGNOSTIC_TONE_BADGE_MAP[executionModeMeta.tone];
	const StatusBadge = DIAGNOSTIC_TONE_BADGE_MAP[statusMeta.tone];

	return (
		<Item
			variant={isHighlighted ? "muted" : "outline"}
			className="flex-col items-stretch gap-4 p-4"
		>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{order.orderNumber}
						</span>
						<span className="text-sm font-semibold text-foreground">
							{order.diagnosticName}
						</span>
						<GhostBadge>{typeLabel}</GhostBadge>
						<ExecutionBadge>{executionModeMeta.label}</ExecutionBadge>
						<StatusBadge>{statusMeta.label}</StatusBadge>
						{hasCriticalFlag && order.orderStatus !== "REVIEWED" ? (
							<NegativeBadge>พบค่าวิกฤต</NegativeBadge>
						) : null}
						{isHighlighted ? <InfoBadge>รายการที่เปิดนำทางมา</InfoBadge> : null}
					</div>

					<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
						สั่งโดย {order.orderedByName} · เวลา {orderedAtLabel} · ประมาณการ{" "}
						{unitPriceLabel}
						{order.externalLabName
							? ` · ห้องปฏิบัติการ: ${order.externalLabName}`
							: ""}
					</p>

					{order.clinicalIndication ? (
						<p className="text-sm leading-relaxed text-foreground">
							ข้อบ่งชี้ทางคลินิก: {order.clinicalIndication}
						</p>
					) : null}

					{order.reviewedByName && reviewedAtLabel ? (
						<p className="text-xs leading-relaxed text-emerald-600 tabular-nums dark:text-emerald-400">
							รับรองผลโดย {order.reviewedByName} · เวลา {reviewedAtLabel}
						</p>
					) : null}

					{order.cancellationReason ? (
						<p className="text-xs leading-relaxed text-destructive">
							เหตุผลที่ยกเลิก: {order.cancellationReason}
						</p>
					) : null}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{canAdvanceToSpecimenCollected ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isAdvancing}
							onClick={advanceToSpecimenCollected}
						>
							<TestTubes data-icon="inline-start" aria-hidden="true" />
							<span>เก็บตัวอย่างแล้ว</span>
						</Button>
					) : null}

					{canAdvanceToInProgress ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isAdvancing}
							onClick={advanceToInProgress}
						>
							<Microscope data-icon="inline-start" aria-hidden="true" />
							<span>กำลังตรวจวิเคราะห์</span>
						</Button>
					) : null}

					{canEditResults ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isAdvancing}
							onClick={openEditResults}
						>
							<FlaskConical data-icon="inline-start" aria-hidden="true" />
							<span>{editResultActionLabel}</span>
						</Button>
					) : null}

					{canReviewOrder ? (
						<Button
							type="button"
							size="xs"
							disabled={isAdvancing}
							onClick={openReview}
						>
							<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
							<span>
								{isClosedEncounter ? "รับรองผลหลังปิดเคส" : "รับรองผลตรวจ"}
							</span>
						</Button>
					) : null}

					{canCancelOrder ? (
						<Button
							type="button"
							size="xs"
							variant="destructive"
							className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
							disabled={isAdvancing}
							onClick={openCancel}
						>
							<XCircle data-icon="inline-start" aria-hidden="true" />
							<span>ยกเลิกคำสั่ง</span>
						</Button>
					) : null}
				</div>
			</div>

			{order.results.length > 0 ||
			order.attachments.length > 0 ||
			order.summaryNotes ? (
				<>
					<Separator />
					<div className="flex flex-col gap-3">
						<EncounterDiagnosticResultsTable />
						<EncounterDiagnosticAttachmentsBar />
						{order.summaryNotes ? (
							<Item variant="muted" className="gap-2 p-3">
								<ClipboardCheck
									className="mt-1 size-4 shrink-0 text-primary"
									aria-hidden="true"
								/>
								<div className="flex flex-col gap-1">
									<span className="text-xs font-medium text-muted-foreground">
										คำอ่านภาพและสรุปผลตรวจ
									</span>
									<p className="text-sm leading-relaxed text-foreground">
										{order.summaryNotes}
									</p>
								</div>
							</Item>
						) : null}
					</div>
				</>
			) : null}
		</Item>
	);
}
