import { useEncounterDiagnosticOrderItemContext } from "#/client/features/encounters/contexts/encounter-diagnostic-order-item.context";
import { useEncounterTabDiagnosticsContext } from "#/client/features/encounters/contexts/encounter-tab-diagnostics.context";
import { formatAttachmentFileSizeLabel } from "#/client/features/encounters/helpers/encounter-tab-diagnostics.helper";
import type { DiagnosticAttachmentItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export function useEncounterDiagnosticAttachmentsBar() {
	const { order } = useEncounterDiagnosticOrderItemContext();
	const { openPreviewAttachment } = useEncounterTabDiagnosticsContext();

	const attachments = order.attachments.map((att) => ({
		...att,
		fileSizeLabel: formatAttachmentFileSizeLabel(att.fileSizeBytes),
		isImage: att.mimeType !== "application/pdf",
	}));

	const previewItem = (attachment: DiagnosticAttachmentItemDto) => {
		openPreviewAttachment({
			fileName: attachment.fileName,
			mimeType: attachment.mimeType,
			fileSizeBytes: attachment.fileSizeBytes,
			fileUrl: attachment.fileUrl,
			uploadedByName: attachment.uploadedByName,
			uploadedAt: attachment.uploadedAt,
		});
	};

	return {
		attachments,
		hasAttachments: attachments.length > 0,
		previewItem,
	};
}
