import { cn } from "cn";
import { AlertTriangle, HeartPulse, HelpCircle, Info } from "lucide-react";
import { useChronicConditionFormContext } from "#/client/features/encounters/contexts/chronic-condition-form.context";
import { CONDITION_SEVERITY_HINT_MAP } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import type { PetChronicConditionSeverityDto } from "#/shared/schemas/pets/pet-enums.schema";

function getConditionSeverityVisual(severity: PetChronicConditionSeverityDto) {
	if (severity === "SEVERE") {
		return {
			Icon: AlertTriangle,
			activeClassName:
				"aria-pressed:bg-destructive/15 aria-pressed:text-destructive aria-pressed:border-destructive/30",
		};
	}
	if (severity === "MODERATE") {
		return {
			Icon: AlertTriangle,
			activeClassName:
				"aria-pressed:bg-warning/15 aria-pressed:text-warning aria-pressed:border-warning/30",
		};
	}
	if (severity === "MILD") {
		return {
			Icon: Info,
			activeClassName:
				"aria-pressed:bg-primary/15 aria-pressed:text-primary aria-pressed:border-primary/30",
		};
	}
	return {
		Icon: HelpCircle,
		activeClassName:
			"aria-pressed:bg-info/15 aria-pressed:text-info aria-pressed:border-info/30",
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
				</div>

				<form.Field name="severity">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>ระดับความรุนแรงของภาวะโรค</AppFieldLabel>
							<ToggleGroup
								multiple={false}
								spacing={2}
								value={[field.state.value]}
								onValueChange={(nextValues) => {
									const matched = severityOptions.find(
										(option) => option.value === nextValues[0],
									);
									if (matched) {
										clearSubmitError();
										field.handleChange(matched.value);
									}
								}}
								variant="outline"
								className="w-full flex-wrap justify-start"
							>
								{severityOptions.map((option) => {
									const { Icon, activeClassName } = getConditionSeverityVisual(
										option.value,
									);
									return (
										<AppToggleGroupItem
											key={option.value}
											value={option.value}
											disabled={isSubmitting}
											className={activeClassName}
										>
											<Icon aria-hidden="true" />
											<span>{option.label}</span>
										</AppToggleGroupItem>
									);
								})}
							</ToggleGroup>
							<AppFieldDescription>
								{CONDITION_SEVERITY_HINT_MAP[field.state.value]}
							</AppFieldDescription>
						</Field>
					)}
				</form.Field>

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
