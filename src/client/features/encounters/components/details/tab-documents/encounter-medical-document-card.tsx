import { Building2 } from "lucide-react";
import { useEncounterMedicalDocumentCard } from "#/client/features/encounters/hooks/use-encounter-medical-document-card";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function EncounterMedicalDocumentCard() {
	const { document, typeLabel, issuedAtLabel } =
		useEncounterMedicalDocumentCard();

	return (
		<Item variant="outline" className="flex-col items-stretch gap-3 p-4">
			<div className="flex min-w-0 flex-col gap-2">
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

				<p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
					{document.contentSummary}
				</p>
			</div>
		</Item>
	);
}
