import { cn } from "cn";
import { FilePenLine } from "lucide-react";
import { useClinicalAmendmentFormContext } from "#/client/features/encounters/contexts/clinical-amendment-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function ClinicalAmendmentDetailsFieldset() {
	const { form, reasonPresets, clearSubmitError, isSubmitting } =
		useClinicalAmendmentFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FilePenLine aria-hidden="true" />
				<span>เหตุผลและเนื้อหาเพิ่มเติมต่อท้าย</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<div className="flex flex-col gap-4">
					<form.AppField name="amendmentReason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลในการบันทึกแก้ไขเพิ่มเติม"
								required
								rows={2}
								disabled={isSubmitting}
								placeholder="เช่น ได้รับผลเพาะเชื้อจากห้องปฏิบัติการภายนอกหลังปิดเคส..."
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.Field name="amendmentReason">
						{(field) => (
							<div className="flex flex-wrap items-center gap-2">
								{reasonPresets.map((preset) => (
									<Button
										key={preset}
										type="button"
										size="xs"
										variant="outline"
										disabled={isSubmitting}
										aria-pressed={field.state.value === preset}
										onClick={() => {
											clearSubmitError();
											field.handleChange(preset);
										}}
										className={cn(
											BUTTON_TRANSLUCENT_HOVER,
											"aria-pressed:bg-primary/15 aria-pressed:text-primary",
										)}
									>
										{preset}
									</Button>
								))}
							</div>
						)}
					</form.Field>
				</div>

				<form.AppField name="amendmentContent">
					{(field) => (
						<field.TextareaField
							label="เนื้อหาที่บันทึกเพิ่มเติมต่อท้าย"
							required
							rows={5}
							disabled={isSubmitting}
							placeholder="ระบุคำอธิบาย รายละเอียดผลตรวจที่ปรับปรุง หรือคำแนะนำเพิ่มเติมที่แจ้งเจ้าของสัตว์..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
