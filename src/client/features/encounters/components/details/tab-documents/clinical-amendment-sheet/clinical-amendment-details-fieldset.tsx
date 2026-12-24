import { FilePenLine } from "lucide-react";
import { useClinicalAmendmentFormContext } from "#/client/features/encounters/contexts/clinical-amendment-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function ClinicalAmendmentDetailsFieldset() {
	const {
		form,
		targetSectionOptions,
		reasonPresets,
		applyReasonPreset,
		isSubmitting,
	} = useClinicalAmendmentFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FilePenLine aria-hidden="true" />
				<span>รายละเอียดบันทึกแก้ไขเพิ่มเติมถาวร</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<AppAlert
					alertType="warning"
					title="บันทึกต่อท้ายถาวร — ไม่สามารถแก้ไขหรือลบย้อนหลังได้"
					description="โปรดตรวจสอบหัวข้อ เหตุผล และเนื้อหาที่ต้องการเพิ่มเติมให้ถูกต้องครบถ้วนก่อนกดบันทึก"
				/>

				<form.AppField name="targetSection">
					{(field) => (
						<field.SelectField
							label="ส่วนของเวชระเบียนที่ต้องการอ้างอิง"
							options={targetSectionOptions}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<div className="flex flex-col gap-2">
					<form.AppField name="amendmentReason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลในการบันทึกแก้ไขเพิ่มเติม"
								required
								placeholder="เช่น ได้รับผลเพาะเชื้อจากห้องปฏิบัติการภายนอกหลังปิดเคส..."
								rows={2}
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<div className="flex flex-wrap gap-2">
						{reasonPresets.map((preset) => (
							<Button
								key={preset}
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isSubmitting}
								onClick={() => applyReasonPreset(preset)}
							>
								{preset}
							</Button>
						))}
					</div>
				</div>

				<form.AppField name="amendmentContent">
					{(field) => (
						<field.TextareaField
							label="เนื้อหาที่บันทึกเพิ่มเติมต่อท้าย"
							required
							placeholder="ระบุคำอธิบาย รายละเอียดผลตรวจที่ปรับปรุง หรือคำแนะนำเพิ่มเติมที่แจ้งเจ้าของสัตว์..."
							rows={5}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
