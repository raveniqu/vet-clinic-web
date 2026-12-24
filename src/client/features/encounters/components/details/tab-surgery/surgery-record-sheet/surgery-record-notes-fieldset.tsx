import { ClipboardList } from "lucide-react";
import { useSurgeryRecordFormContext } from "#/client/features/encounters/contexts/surgery-record-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function SurgeryRecordNotesFieldset() {
	const { form, isSubmitting } = useSurgeryRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ClipboardList aria-hidden="true" />
				<span>บันทึกรายละเอียดระหว่างผ่าตัดและการพักฟื้น</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="operativeFindings">
					{(field) => (
						<field.TextareaField
							label="สิ่งที่ตรวจพบและขั้นตอนสำคัญระหว่างผ่าตัด"
							placeholder="บันทึกลักษณะอวัยวะ รอยโรค การเย็บแผล หรือการห้ามเลือด"
							rows={2}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<form.AppField name="complications">
					{(field) => (
						<field.TextareaField
							label="ภาวะแทรกซ้อนที่พบ (ถ้ามี)"
							placeholder="เช่น ภาวะเลือดออกผิดปกติ ความดันตก หรือเว้นว่างหากไม่พบ"
							rows={2}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<form.AppField name="recoverySummary">
					{(field) => (
						<field.TextareaField
							label="บันทึกอาการช่วงพักฟื้นระหว่างวัน"
							placeholder="สรุประดับการรู้สึกตัว การหายใจ และการทรงตัวหลังผ่าตัด"
							rows={2}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<form.AppField name="homeCareInstructions">
					{(field) => (
						<field.TextareaField
							label="คำแนะนำการดูแลที่บ้าน"
							placeholder="เช่น การใส่ปลอกคอกันเลีย การดูแลแผล และวันนัดตรวจซ้ำ"
							rows={2}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
