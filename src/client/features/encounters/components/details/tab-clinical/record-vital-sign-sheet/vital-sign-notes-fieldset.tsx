import { cn } from "cn";
import { ClipboardPen } from "lucide-react";
import { useRecordVitalSignFormContext } from "#/client/features/encounters/contexts/record-vital-sign-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function VitalSignNotesFieldset() {
	const { form, vitalSignNotesPresets, clearSubmitError, isSubmitting } =
		useRecordVitalSignFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ClipboardPen aria-hidden="true" />
				<span>หมายเหตุสัญญาณชีพ</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-3">
				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุเพิ่มเติม (ถ้ามี)"
							rows={2}
							disabled={isSubmitting}
							placeholder="เช่น สัตว์เลี้ยงตื่นตัว ผลตรวจอาจสูงเล็กน้อยจากความเครียด"
							className="leading-relaxed"
						/>
					)}
				</form.AppField>

				<form.Field name="notes">
					{(field) => (
						<div className="flex flex-wrap items-center gap-2">
							{vitalSignNotesPresets.map((preset) => (
								<Button
									key={preset}
									type="button"
									size="xs"
									variant="ghost"
									disabled={isSubmitting}
									aria-pressed={field.state.value === preset}
									onClick={() => {
										clearSubmitError();
										field.handleChange(preset);
									}}
									className={cn(
										BUTTON_TRANSLUCENT_IDLE,
										"aria-pressed:bg-primary/15 aria-pressed:text-primary",
									)}
								>
									{preset}
								</Button>
							))}
						</div>
					)}
				</form.Field>
			</FieldContent>
		</AppFieldSet>
	);
}
