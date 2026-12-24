import { cn } from "cn";
import {
	CalendarClock,
	FlaskConical,
	Phone,
	Scissors,
	Stethoscope,
	Syringe,
} from "lucide-react";
import { useFollowUpFormContext } from "#/client/features/encounters/contexts/follow-up-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type { AppointmentFollowUpTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

function getFollowUpTypeIcon(type: AppointmentFollowUpTypeDto) {
	if (type === "RECHECK") return Stethoscope;
	if (type === "SUTURE_REMOVAL") return Scissors;
	if (type === "LAB_RECHECK") return FlaskConical;
	if (type === "VACCINE_NEXT") return Syringe;
	return Phone;
}

export function FollowUpScheduleFieldset() {
	const {
		form,
		typeOptions,
		dateOffsetPresets,
		applyDateOffsetPreset,
		clearSubmitError,
		isSubmitting,
	} = useFollowUpFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<CalendarClock aria-hidden="true" />
				<span>ประเภทและวันแนะนำติดตามผล</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="followUpType">
					{(field) => (
						<field.ToggleGroupField
							label="ประเภทการติดตามผล"
							required
							disabled={isSubmitting}
							options={typeOptions.map((option) => ({
								...option,
								icon: getFollowUpTypeIcon(option.value),
							}))}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>

				<div className="flex flex-col gap-4">
					<div className="w-full sm:max-w-xs">
						<form.AppField name="recommendedDate">
							{(field) => (
								<field.DateField
									label="วันที่แนะนำให้ติดตามผล"
									required
									disabled={isSubmitting}
									description="ใช้เป็นวันที่ตั้งต้นเมื่อกดลงวัน-เวลานัดในตารางนัดหมาย"
								/>
							)}
						</form.AppField>
					</div>

					<form.Field name="recommendedDate">
						{(field) => (
							<div className="flex flex-wrap items-center gap-2">
								{dateOffsetPresets.map((preset) => (
									<Button
										key={preset.offsetDays}
										type="button"
										size="sm"
										variant="outline"
										disabled={isSubmitting}
										aria-pressed={field.state.value === preset.isoDate}
										onClick={() => applyDateOffsetPreset(preset.offsetDays)}
										className={cn(
											BUTTON_TRANSLUCENT_HOVER,
											"aria-pressed:border-primary/30 aria-pressed:bg-primary/15 aria-pressed:text-primary",
										)}
									>
										{preset.label}
									</Button>
								))}
							</div>
						)}
					</form.Field>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
