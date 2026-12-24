import { Paperclip, PenTool, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import { useTreatmentConsentFormContext } from "#/client/features/encounters/contexts/treatment-consent-form.context";
import { GhostBadge, InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import { Item } from "#/client/shared/shadcn/components/ui/item";

export function TreatmentConsentSignatureFieldset() {
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const {
		form,
		relationshipOptions,
		evidenceDraft,
		isEvidenceOnlyMode,
		isSubmitting,
		handleFileSelected,
		attachSampleSignature,
		clearEvidence,
	} = useTreatmentConsentFormContext();

	const clinicalDisabled = isSubmitting || isEvidenceOnlyMode;

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<PenTool aria-hidden="true" />
				<span>ผู้ลงนามยินยอมและหลักฐานลายเซ็น</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="signedByName">
						{(field) => (
							<field.TextField
								label="ชื่อ-นามสกุลผู้ลงนามจริง"
								required
								placeholder="เช่น นางสาวนภัสสร กุลธวัช"
								disabled={clinicalDisabled}
							/>
						)}
					</form.AppField>

					<form.AppField name="relationshipToPet">
						{(field) => (
							<field.SelectField
								label="ความสัมพันธ์กับสัตว์เลี้ยง"
								options={relationshipOptions}
								disabled={clinicalDisabled}
							/>
						)}
					</form.AppField>
				</div>

				<div className="flex flex-col gap-2">
					<AppFieldLabel>ไฟล์ภาพลายเซ็นหรือสแกนเอกสารใบยินยอม</AppFieldLabel>
					<AppFieldDescription>
						รองรับไฟล์ภาพ (JPEG/PNG) หรือเอกสาร PDF ขนาดไม่เกิน 5 เมกะไบต์
					</AppFieldDescription>

					<input
						ref={fileInputRef}
						type="file"
						accept=".pdf,image/jpeg,image/png"
						className="sr-only"
						onChange={(event) => {
							const file = event.target.files?.[0] ?? null;
							void handleFileSelected(file);
							event.target.value = "";
						}}
					/>

					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isSubmitting}
							onClick={() => fileInputRef.current?.click()}
						>
							<Upload data-icon="inline-start" aria-hidden="true" />
							<span>เลือกไฟล์หลักฐานจากเครื่อง</span>
						</Button>

						<Button
							type="button"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isSubmitting}
							onClick={attachSampleSignature}
						>
							<Paperclip data-icon="inline-start" aria-hidden="true" />
							<span>แนบภาพลายเซ็นตัวอย่าง</span>
						</Button>
					</div>

					{evidenceDraft ? (
						<Item
							variant="muted"
							className="flex items-center justify-between gap-2 p-3"
						>
							<div className="flex min-w-0 flex-wrap items-center gap-2">
								<InfoBadge>
									{evidenceDraft.mimeType === "application/pdf"
										? "เอกสาร PDF"
										: "ภาพลายเซ็น"}
								</InfoBadge>
								<span className="truncate text-sm font-medium text-foreground">
									{evidenceDraft.fileName}
								</span>
							</div>
							<Button
								type="button"
								size="icon-xs"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER}
								disabled={isSubmitting}
								aria-label="ลบไฟล์หลักฐานลายเซ็น"
								onClick={clearEvidence}
							>
								<Trash2 aria-hidden="true" />
							</Button>
						</Item>
					) : (
						<GhostBadge>ยังไม่ได้แนบไฟล์หลักฐาน (แนบภายหลังได้)</GhostBadge>
					)}
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
