import { cn } from "cn";
import { FilePenLine, RefreshCw } from "lucide-react";
import { useMedicalDocumentFormContext } from "#/client/features/encounters/contexts/medical-document-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function MedicalDocumentContentFieldset() {
	const { form, recomposeFromEncounterData, isSubmitting } =
		useMedicalDocumentFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend className="w-full">
				<span className="flex flex-1 items-center gap-2">
					<FilePenLine aria-hidden="true" />
					<span>หัวเรื่องและเนื้อหาเอกสาร</span>
				</span>
				<Button
					type="button"
					size="xs"
					variant="ghost"
					disabled={isSubmitting}
					onClick={recomposeFromEncounterData}
					className={cn(BUTTON_TRANSLUCENT_HOVER, "shrink-0")}
				>
					<RefreshCw data-icon="inline-start" aria-hidden="true" />
					<span>จัดร่างจากข้อมูลเคสใหม่</span>
				</Button>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="หัวเรื่องเอกสาร"
							required
							disabled={isSubmitting}
							placeholder="เช่น ใบส่งตัวรักษาต่อ — เจ้าโชค"
						/>
					)}
				</form.AppField>

				<form.AppField name="contentSummary">
					{(field) => (
						<field.TextareaField
							label="เนื้อหาสรุปในเอกสาร (แก้ไขเพิ่มเติมก่อนออกฉบับจริงได้)"
							required
							rows={8}
							disabled={isSubmitting}
							placeholder="กรอกรายละเอียดการตรวจ สัญญาณชีพ ยาที่ให้ ผลตรวจ หรือคำแนะนำ..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
