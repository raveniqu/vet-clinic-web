import { Eye, FileText, Image as ImageIcon } from "lucide-react";
import { useEncounterDiagnosticAttachmentsBar } from "#/client/features/encounters/hooks/use-encounter-diagnostic-attachments-bar";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterDiagnosticAttachmentsBar() {
	const { attachments, hasAttachments, previewItem } =
		useEncounterDiagnosticAttachmentsBar();

	if (!hasAttachments) {
		return null;
	}

	return (
		<div className="flex flex-col gap-2">
			<p className="text-xs font-medium text-muted-foreground">
				ไฟล์รายงานผลและภาพวินิจฉัย ({attachments.length} ไฟล์)
			</p>
			<div className="flex flex-wrap items-center gap-2">
				{attachments.map((att) => (
					<Button
						key={att.attachmentId}
						type="button"
						size="xs"
						variant="outline"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={() => previewItem(att)}
					>
						{att.isImage ? (
							<ImageIcon data-icon="inline-start" aria-hidden="true" />
						) : (
							<FileText data-icon="inline-start" aria-hidden="true" />
						)}
						<span>{att.fileName}</span>
						<span className="text-muted-foreground tabular-nums">
							({att.fileSizeLabel})
						</span>
						<Eye data-icon="inline-end" aria-hidden="true" />
					</Button>
				))}
			</div>
		</div>
	);
}
