import { cn } from "cn";
import { AlertTriangle, HeartPulse, HelpCircle, Info } from "lucide-react";
import { useChronicConditionFormContext } from "#/client/features/encounters/contexts/chronic-condition-form.context";
import { CONDITION_SEVERITY_HINT_MAP } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import type { AppToggleTone } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type { PetChronicConditionSeverityDto } from "#/shared/schemas/pets/pet-enums.schema";

function getConditionSeverityVisual(severity: PetChronicConditionSeverityDto): {
	icon: typeof AlertTriangle;
	tone: AppToggleTone;
} {
	if (severity === "SEVERE") {
		return {
			icon: AlertTriangle,
			tone: "destructive",
		};
	}
	if (severity === "MODERATE") {
		return {
			icon: AlertTriangle,
			tone: "warning",
		};
	}
	if (severity === "MILD") {
		return {
			icon: Info,
			tone: "primary",
		};
	}
	return {
		icon: HelpCircle,
		tone: "info",
	};
}

export function ChronicConditionInfoFieldset() {
	const {
		form,
		conditionNamePresets,
		severityOptions,
		clearSubmitError,
		isSubmitting,
	} = useChronicConditionFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<HeartPulse aria-hidden="true" />
				<span>ข้อมูลโรคประจำตัวและแนวทางดูแล</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<div className="flex flex-col gap-4">
					<form.AppField name="conditionName">
						{(field) => (
							<field.TextField
								label="ชื่อโรคประจำตัวหรือภาวะเรื้อรัง"
								required
								disabled={isSubmitting}
								placeholder="เช่น โรคไตเรื้อรัง, โรคลิ้นหัวใจรั่ว, เบาหวาน"
							/>
						)}
					</form.AppField>

					<form.Field name="conditionName">
						{(field) => (
							<div className="flex flex-wrap items-center gap-2">
								{conditionNamePresets.map((preset) => (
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

				<form.AppField name="severity">
					{(field) => (
						<field.ToggleGroupField
							label="ระดับความรุนแรงของภาวะโรค"
							disabled={isSubmitting}
							options={severityOptions.map((option) => ({
								...option,
								...getConditionSeverityVisual(option.value),
							}))}
							description={(value) => CONDITION_SEVERITY_HINT_MAP[value]}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>

				<form.AppField name="managementNotes">
					{(field) => (
						<field.TextareaField
							label="แนวทางการดูแลหรือข้อควรระวังเฉพาะ"
							required
							rows={3}
							disabled={isSubmitting}
							placeholder="ระบุแผนคุมอาการ ยาที่ทานประจำ หรือกลุ่มยาที่ควรหลีกเลี่ยง..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
