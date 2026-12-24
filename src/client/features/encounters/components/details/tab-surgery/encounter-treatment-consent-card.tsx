import { Eye, FilePenLine, Paperclip } from "lucide-react";
import { useEncounterTreatmentConsentCard } from "#/client/features/encounters/hooks/use-encounter-treatment-consent-card";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function EncounterTreatmentConsentCard() {
	const {
		consent,
		hasEvidenceFile,
		relationshipLabel,
		signedAtLabel,
		canEditOrAttach,
		editButtonLabel,
		openPreview,
		openEdit,
	} = useEncounterTreatmentConsentCard();

	return (
		<Item variant="outline" className="flex-col items-stretch gap-3 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{consent.consentNumber}
						</span>
						{consent.isGranted ? (
							<SuccessBadge>ยินยอมให้ดำเนินการ</SuccessBadge>
						) : (
							<NegativeBadge>เจ้าของปฏิเสธไม่ยินยอม</NegativeBadge>
						)}
						{consent.costEstimateNumber ? (
							<InfoBadge className="tabular-nums">
								เชื่อม {consent.costEstimateNumber}
							</InfoBadge>
						) : null}
						{hasEvidenceFile ? (
							<GhostBadge>
								<Paperclip className="size-3" aria-hidden="true" />
								<span>แนบหลักฐานลายเซ็นแล้ว</span>
							</GhostBadge>
						) : (
							<GhostBadge>ยังไม่ได้แนบไฟล์ลายเซ็น</GhostBadge>
						)}
					</div>

					<p className="text-sm leading-relaxed font-medium text-foreground">
						{consent.procedureSummary}
					</p>

					<p className="text-xs leading-relaxed text-muted-foreground">
						ความเสี่ยงที่อธิบายแล้ว: {consent.risksExplained}
					</p>

					<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
						ผู้ลงนาม: {consent.signedByName} ({relationshipLabel}) · พยานผู้ชี้แจง:{" "}
						{consent.explainedByName} · เวลา {signedAtLabel}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{hasEvidenceFile ? (
						<Button
							type="button"
							size="xs"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openPreview}
						>
							<Eye data-icon="inline-start" aria-hidden="true" />
							<span>ดูตัวอย่างหลักฐานลายเซ็น</span>
						</Button>
					) : null}

					{canEditOrAttach ? (
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openEdit}
						>
							<FilePenLine data-icon="inline-start" aria-hidden="true" />
							<span>{editButtonLabel}</span>
						</Button>
					) : null}
				</div>
			</div>
		</Item>
	);
}
