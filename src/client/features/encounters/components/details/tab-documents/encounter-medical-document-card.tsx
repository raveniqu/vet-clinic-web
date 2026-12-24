import { Building2, Printer } from "lucide-react";
import { useEncounterMedicalDocumentCard } from "#/client/features/encounters/hooks/use-encounter-medical-document-card";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function EncounterMedicalDocumentCard() {
	const { document, typeLabel, issuedAtLabel, canPrint, openPrintPreview } =
		useEncounterMedicalDocumentCard();

	return (
		<Item variant="outline" className="flex-col items-stretch gap-3 p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<GhostBadge className="font-mono tabular-nums">
							{document.documentNumber}
						</GhostBadge>
						<InfoBadge>{typeLabel}</InfoBadge>
						{document.referredHospitalName ? (
							<GhostBadge className="gap-1">
								<Building2 className="size-3" aria-hidden="true" />
								<span>{document.referredHospitalName}</span>
							</GhostBadge>
						) : null}
					</div>

					<p className="text-sm font-semibold text-foreground">
						{document.title}
					</p>

					<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
						ผู้ออกเอกสาร: {document.issuedByVetName}
						{document.vetLicenseNumberSnapshot
							? ` · เลขที่ใบอนุญาตประกอบวิชาชีพ ${document.vetLicenseNumberSnapshot}`
							: ""}
						{` · ออกเมื่อ ${issuedAtLabel}`}
					</p>

					<p className="line-clamp-3 text-sm leading-relaxed whitespace-pre-line text-foreground">
						{document.contentSummary}
					</p>
				</div>

				{canPrint ? (
					<Button
						type="button"
						size="sm"
						variant="outline"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={openPrintPreview}
					>
						<Printer data-icon="inline-start" aria-hidden="true" />
						<span>ดูตัวอย่างและพิมพ์เอกสาร</span>
					</Button>
				) : null}
			</div>
		</Item>
	);
}
