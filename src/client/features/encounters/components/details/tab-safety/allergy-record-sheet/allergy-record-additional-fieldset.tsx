import { FileText } from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function AllergyRecordAdditionalFieldset() {
	const { form, isSubmitting } = useAllergyRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText aria-hidden="true" />
				<span>ข้อมูลเพิ่มเติม (ถ้ามี)</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="relatedProductName">
					{(field) => (
						<field.TextField
							label="ชื่อผลิตภัณฑ์หรือกลุ่มยาที่เกี่ยวข้อง (ถ้ามี)"
							disabled={isSubmitting}
							placeholder="เช่น ยากลุ่ม Penicillin หรือชื่อการค้าเฉพาะ"
						/>
					)}
				</form.AppField>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุเพิ่มเติม (ถ้ามี)"
							rows={2}
							disabled={isSubmitting}
							placeholder="เช่น ยาทางเลือกที่เคยใช้ได้ผล หรือรายละเอียดการรักษา..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
