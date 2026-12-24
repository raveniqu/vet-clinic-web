import { FileText } from "lucide-react";
import { useTreatmentConsentFormContext } from "#/client/features/encounters/contexts/treatment-consent-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function TreatmentConsentDetailsFieldset() {
	const {
		form,
		selectableEstimateOptions,
		decisionOptions,
		isEvidenceOnlyMode,
		isSubmitting,
	} = useTreatmentConsentFormContext();

	const clinicalDisabled = isSubmitting || isEvidenceOnlyMode;

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText aria-hidden="true" />
				<span>รายละเอียดหัตถการและความเสี่ยงที่อธิบาย</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="costEstimateId">
					{(field) => (
						<field.SelectField
							label="เชื่อมโยงใบประเมินค่ารักษา (ถ้ามี)"
							options={selectableEstimateOptions}
							disabled={clinicalDisabled}
						/>
					)}
				</form.AppField>

				<form.AppField name="procedureSummary">
					{(field) => (
						<field.TextareaField
							label="สรุปแผนการผ่าตัดหรือหัตถการที่แจ้งเจ้าของ"
							required
							placeholder="เช่น ผ่าตัดทำหมันแมวเพศเมียภายใต้การวางยาสลบทั่วไป"
							rows={2}
							disabled={clinicalDisabled}
						/>
					)}
				</form.AppField>

				<form.AppField name="risksExplained">
					{(field) => (
						<field.TextareaField
							label="ความเสี่ยง ภาวะแทรกซ้อน และทางเลือกที่อธิบายให้เจ้าของทราบ"
							required
							placeholder="ระบุความเสี่ยงด้านยาสลบ ภาวะแทรกซ้อน และทางเลือกการดูแลหลังผ่าตัด..."
							rows={3}
							disabled={clinicalDisabled}
						/>
					)}
				</form.AppField>

				<form.AppField name="decision">
					{(field) => (
						<field.RadioGroupField
							label="ผลการตัดสินใจของเจ้าของสัตว์"
							required
							columns={1}
							options={decisionOptions}
							disabled={clinicalDisabled}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
