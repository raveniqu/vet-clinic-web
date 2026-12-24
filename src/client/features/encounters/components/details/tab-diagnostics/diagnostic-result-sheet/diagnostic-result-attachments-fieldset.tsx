import { cn } from "cn";
import {
	Eye,
	FileText,
	Image as ImageIcon,
	Loader2,
	Paperclip,
	Trash2,
	Upload,
} from "lucide-react";
import { useDiagnosticResultFormContext } from "#/client/features/encounters/contexts/diagnostic-result-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
} from "#/client/shared/shadcn/components/ui/empty";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function DiagnosticResultAttachmentsFieldset() {
	const {
		attachments,
		fileInputRef,
		isReadingFiles,
		attachmentError,
		triggerLocalFilePicker,
		handleLocalFilesSelected,
		removeAttachment,
		previewAttachmentDraft,
		isSubmitting,
	} = useDiagnosticResultFormContext();

	const hasAttachments = attachments.length > 0;

	return (
		<AppFieldSet>
			<AppFieldLegend className={hasAttachments ? "w-full" : undefined}>
				<span
					className={
						hasAttachments
							? "flex flex-1 items-center gap-2"
							: "flex items-center gap-2"
					}
				>
					<Paperclip aria-hidden="true" />
					<span>ไฟล์รายงานผลและภาพวินิจฉัย ({attachments.length} ไฟล์)</span>
				</span>
				{hasAttachments ? (
					<Button
						type="button"
						size="xs"
						variant="outline"
						className={cn(BUTTON_TRANSLUCENT_HOVER, "shrink-0")}
						disabled={isSubmitting || isReadingFiles}
						onClick={triggerLocalFilePicker}
					>
						{isReadingFiles ? (
							<Loader2
								className="animate-spin"
								data-icon="inline-start"
								aria-hidden="true"
							/>
						) : (
							<Upload data-icon="inline-start" aria-hidden="true" />
						)}
						<span>เลือกไฟล์จากเครื่อง</span>
					</Button>
				) : null}
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-3">
				<input
					ref={fileInputRef}
					type="file"
					multiple
					accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
					className="hidden"
					onChange={(event) =>
						void handleLocalFilesSelected(event.target.files)
					}
				/>

				{attachmentError ? (
					<AppAlert
						alertType="negative"
						title="ไฟล์ที่เลือกไม่ถูกต้อง"
						description={attachmentError}
					/>
				) : null}

				{!hasAttachments ? (
					<Empty className="gap-3 p-4">
						<EmptyHeader>
							<EmptyDescription className="text-xs leading-relaxed">
								รองรับไฟล์ PDF, JPEG และ PNG ขนาดไม่เกิน 10 เมกะไบต์ต่อไฟล์
								พร้อมเปิดดูตัวอย่างก่อนบันทึกได้ทันที
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								size="sm"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isSubmitting || isReadingFiles}
								onClick={triggerLocalFilePicker}
							>
								{isReadingFiles ? (
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
								) : (
									<Upload data-icon="inline-start" aria-hidden="true" />
								)}
								<span>เลือกไฟล์จากเครื่อง</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : (
					<>
						<AppFieldDescription>
							รองรับไฟล์ PDF, JPEG และ PNG ขนาดไม่เกิน 10 เมกะไบต์ต่อไฟล์
							พร้อมเปิดดูตัวอย่างก่อนบันทึกได้ทันที
						</AppFieldDescription>

						<div className="flex flex-col gap-2">
							{attachments.map((att) => (
								<Item
									key={att.localKey}
									variant="outline"
									className="flex-wrap items-center justify-between gap-3 p-3"
								>
									<div className="flex min-w-0 flex-1 items-center gap-3">
										{att.isImage ? (
											<ImageIcon
												className="size-4 shrink-0 text-primary"
												aria-hidden="true"
											/>
										) : (
											<FileText
												className="size-4 shrink-0 text-primary"
												aria-hidden="true"
											/>
										)}
										<div className="flex min-w-0 flex-col">
											<span className="truncate text-sm font-medium text-foreground">
												{att.fileName}
											</span>
											<span className="text-xs text-muted-foreground tabular-nums">
												{att.mimeType === "application/pdf"
													? "เอกสาร PDF"
													: "ไฟล์รูปภาพ"}{" "}
												· {att.fileSizeLabel}
											</span>
										</div>
									</div>

									<div className="flex items-center gap-2">
										<Button
											type="button"
											size="xs"
											variant="outline"
											className={BUTTON_TRANSLUCENT_HOVER}
											onClick={() => previewAttachmentDraft(att)}
										>
											<Eye data-icon="inline-start" aria-hidden="true" />
											<span>ดูตัวอย่าง</span>
										</Button>
										<Button
											type="button"
											size="xs"
											variant="destructive"
											className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
											disabled={isSubmitting}
											onClick={() => removeAttachment(att.localKey)}
										>
											<Trash2 data-icon="inline-start" aria-hidden="true" />
											<span>นำออก</span>
										</Button>
									</div>
								</Item>
							))}
						</div>
					</>
				)}
			</FieldContent>
		</AppFieldSet>
	);
}
