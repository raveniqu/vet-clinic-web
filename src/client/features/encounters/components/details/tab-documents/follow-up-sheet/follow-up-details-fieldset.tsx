import { CalendarClock } from "lucide-react";
import { useFollowUpFormContext } from "#/client/features/encounters/contexts/follow-up-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function FollowUpDetailsFieldset() {
	const {
		form,
		typeOptions,
		dateOffsetPresets,
		reasonPresets,
		applyDateOffsetPreset,
		applyReasonPreset,
		isSubmitting,
	} = useFollowUpFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<CalendarClock aria-hidden="true" />
				<span>รายละเอียดการติดตามผล</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="followUpType">
					{(field) => (
						<field.SelectField
							label="ประเภทการติดตามผล"
							options={typeOptions}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<div className="flex flex-col gap-2">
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

					<div className="flex flex-wrap gap-2">
						{dateOffsetPresets.map((preset) => (
							<Button
								key={preset.offsetDays}
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								disabled={isSubmitting}
								onClick={() => applyDateOffsetPreset(preset.offsetDays)}
							>
								{preset.label}
							</Button>
						))}
					</div>
				</div>

				<div className="flex flex-col gap-2">
					<form.AppField name="reason">
						{(field) => (
							<field.TextareaField
								label="เหตุผลและสิ่งที่ต้องประเมินในการติดตาม"
								required
								placeholder="เช่น นัดตรวจแผลผ่าตัดและตัดไหม หรือนัดฟังผลตรวจค่าตับซ้ำ..."
								rows={3}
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
			</FieldContent>
		</AppFieldSet>
	);
}
