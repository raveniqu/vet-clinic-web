import { cn } from "cn";
import { FileText } from "lucide-react";
import { useFollowUpFormContext } from "#/client/features/encounters/contexts/follow-up-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function FollowUpReasonFieldset() {
	const { form, reasonPresets, clearSubmitError, isSubmitting } =
		useFollowUpFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText aria-hidden="true" />
				<span>เหตุผลและสิ่งที่ต้องประเมิน</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="reason">
					{(field) => (
						<field.TextareaField
							label="เหตุผลและรายละเอียดที่ต้องการติดตาม"
							required
							rows={3}
							disabled={isSubmitting}
							placeholder="เช่น นัดตรวจแผลผ่าตัดและตัดไหม หรือนัดฟังผลตรวจค่าตับซ้ำ..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>

				<form.Field name="reason">
					{(field) => (
						<div className="flex flex-wrap items-center gap-2">
							{reasonPresets.map((preset) => (
								<Button
									key={preset}
									type="button"
									size="sm"
									variant="outline"
									disabled={isSubmitting}
									aria-pressed={field.state.value === preset}
									onClick={() => {
										clearSubmitError();
										field.handleChange(preset);
									}}
									className={cn(
										BUTTON_TRANSLUCENT_HOVER,
										"aria-pressed:border-primary/30 aria-pressed:bg-primary/15 aria-pressed:text-primary",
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
