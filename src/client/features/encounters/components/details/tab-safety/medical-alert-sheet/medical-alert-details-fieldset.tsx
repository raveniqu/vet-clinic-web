import { cn } from "cn";
import { FileText } from "lucide-react";
import { useMedicalAlertFormContext } from "#/client/features/encounters/contexts/medical-alert-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function MedicalAlertDetailsFieldset() {
	const { form, titlePresets, clearSubmitError, isSubmitting } =
		useMedicalAlertFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText aria-hidden="true" />
				<span>รายละเอียดและวันเริ่มมีผล</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<div className="flex flex-col gap-4">
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="หัวข้อข้อควรระวัง"
								required
								disabled={isSubmitting}
								placeholder="เช่น หลีกเลี่ยงยาต้านอักเสบกลุ่ม NSAIDs, เสี่ยงขณะวางยาสลบ"
							/>
						)}
					</form.AppField>

					<form.Field name="title">
						{(field) => (
							<div className="flex flex-wrap items-center gap-2">
								{titlePresets.map((preset) => (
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

				<form.AppField name="description">
					{(field) => (
						<field.TextareaField
							label="รายละเอียดและคำแนะนำการดูแล"
							required
							rows={3}
							disabled={isSubmitting}
							placeholder="อธิบายสาเหตุ ข้อห้าม และแนวทางจัดการที่ทีมรักษาต้องปฏิบัติตาม..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>

				<div className="w-full sm:max-w-xs">
					<form.AppField name="effectiveFrom">
						{(field) => (
							<field.DateField
								label="วันที่มีผลบังคับใช้"
								required
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
