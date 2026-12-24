import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { formatAttachmentFileSizeLabel } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useDiagnosticAttachmentPreviewDialog() {
	const { previewAttachment, closePreviewAttachment } =
		useEncounterTabDiagnosticsContext();

	const handleOpenChange = (nextOpen: boolean) => {
		if (!nextOpen) {
			closePreviewAttachment();
		}
	};

	return {
		open: previewAttachment !== null,
		attachment: previewAttachment,
		isImage:
			previewAttachment !== null &&
			previewAttachment.mimeType !== "application/pdf",
		isPdf:
			previewAttachment !== null &&
			previewAttachment.mimeType === "application/pdf",
		fileSizeLabel: previewAttachment
			? formatAttachmentFileSizeLabel(previewAttachment.fileSizeBytes)
			: "",
		uploadedAtLabel: previewAttachment?.uploadedAt
			? formatEncounterStartedLabel(previewAttachment.uploadedAt)
			: null,
		onOpenChange: handleOpenChange,
		closeDialog: closePreviewAttachment,
	};
}
