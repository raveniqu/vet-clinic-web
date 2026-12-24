import { Download, FileText, Image as ImageIcon } from "lucide-react";
import { useDiagnosticAttachmentPreviewDialog } from "#/client/features/encounters/hooks/use-diagnostic-attachment-preview-dialog";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function DiagnosticAttachmentPreviewDialog() {
	const {
		open,
		attachment,
		isImage,
		isPdf,
		fileSizeLabel,
		uploadedAtLabel,
		onOpenChange,
		closeDialog,
	} = useDiagnosticAttachmentPreviewDialog();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="flex flex-col gap-4 sm:max-w-3xl">
				<DialogHeader className="gap-2">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
							{isImage ? (
								<ImageIcon className="size-5 text-primary" aria-hidden="true" />
							) : (
								<FileText className="size-5 text-primary" aria-hidden="true" />
							)}
							<span className="truncate">
								{attachment?.fileName ?? "ตัวอย่างไฟล์แนบ"}
							</span>
						</DialogTitle>
						{attachment ? (
							<InfoBadge>{isPdf ? "เอกสาร PDF" : "ไฟล์รูปภาพ"}</InfoBadge>
						) : null}
						{fileSizeLabel ? (
							<GhostBadge className="tabular-nums">{fileSizeLabel}</GhostBadge>
						) : null}
					</div>
					<DialogDescription className="text-sm leading-relaxed tabular-nums">
						{attachment?.uploadedByName && uploadedAtLabel
							? `อัปโหลดโดย ${attachment.uploadedByName} · เวลา ${uploadedAtLabel}`
							: "ตรวจสอบความชัดเจนและรายละเอียดของไฟล์แนบภายในหน้าต่างตัวอย่าง"}
					</DialogDescription>
				</DialogHeader>

				{attachment ? (
					<Item variant="muted" className="flex-col items-stretch p-2">
						{isImage ? (
							<img
								src={attachment.fileUrl}
								alt={attachment.fileName}
								className="max-h-96 w-full rounded-md bg-background object-contain"
							/>
						) : isPdf ? (
							<iframe
								title={attachment.fileName}
								src={attachment.fileUrl}
								className="h-96 w-full rounded-md bg-background"
							/>
						) : null}
					</Item>
				) : null}

				<DialogFooter className="gap-2 sm:justify-between">
					{attachment ? (
						<a
							href={attachment.fileUrl}
							download={attachment.fileName}
							className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
						>
							<Download className="size-4" aria-hidden="true" />
							<span>ดาวน์โหลดไฟล์</span>
						</a>
					) : (
						<span />
					)}

					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={closeDialog}
					>
						ปิดหน้าต่าง
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
