import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useConsentEvidencePreviewDialog() {
	const { evidencePreviewTarget, closeEvidencePreview } =
		useEncounterTabSurgeryContext();

	const isImage =
		evidencePreviewTarget?.mimeType === "image/jpeg" ||
		evidencePreviewTarget?.mimeType === "image/png";
	const isPdf = evidencePreviewTarget?.mimeType === "application/pdf";

	return {
		open: Boolean(evidencePreviewTarget),
		target: evidencePreviewTarget,
		isImage,
		isPdf,
		signedAtLabel: evidencePreviewTarget
			? formatEncounterStartedLabel(evidencePreviewTarget.signedAt)
			: "",
		onOpenChange: (nextOpen: boolean) => {
			if (!nextOpen) closeEvidencePreview();
		},
		closeDialog: closeEvidencePreview,
	};
}
