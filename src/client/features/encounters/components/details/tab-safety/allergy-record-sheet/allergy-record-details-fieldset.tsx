import { cn } from "cn";
import {
	AlertTriangle,
	FlaskConical,
	HelpCircle,
	Info,
	Pill,
	ShieldAlert,
	Sparkles,
	Syringe,
	Trees,
	Utensils,
} from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
import { ALLERGY_SEVERITY_HINT_MAP } from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import type { AppToggleTone } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type {
	PetAllergySeverityDto,
	PetAllergyTypeDto,
} from "#/shared/schemas/pets/pet-enums.schema";

function getAllergyTypeIcon(type: PetAllergyTypeDto) {
	if (type === "MEDICATION") return Pill;
	if (type === "VACCINE") return Syringe;
	if (type === "FOOD") return Utensils;
	if (type === "CHEMICAL") return FlaskConical;
	if (type === "ENVIRONMENTAL") return Trees;
	return Sparkles;
}

function getAllergySeverityVisual(severity: PetAllergySeverityDto): {
	icon: typeof ShieldAlert;
	tone: AppToggleTone;
} {
	if (severity === "LIFE_THREATENING" || severity === "SEVERE") {
		return {
			icon: severity === "LIFE_THREATENING" ? ShieldAlert : AlertTriangle,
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

export function AllergyRecordDetailsFieldset() {
	const {
		form,
		allergyTypeOptions,
		severityOptions,
		commonAllergenPresets,
		commonReactionPresets,
		handleAllergyTypeChange,
		clearSubmitError,
		isSubmitting,
	} = useAllergyRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ShieldAlert aria-hidden="true" />
				<span>ข้อมูลสารก่อภูมิแพ้และความรุนแรง</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="allergyType">
					{(field) => (
						<field.ToggleGroupField
							label="ประเภทการแพ้"
							disabled={isSubmitting}
							options={allergyTypeOptions.map((option) => ({
								...option,
								icon: getAllergyTypeIcon(option.value),
							}))}
							onValueChange={(nextValue) => {
								clearSubmitError();
								handleAllergyTypeChange(nextValue);
							}}
						/>
					)}
				</form.AppField>

				<div className="flex flex-col gap-4">
					<form.AppField name="allergenName">
						{(field) => (
							<field.TextField
								label="ชื่อสารก่อภูมิแพ้ ยา วัคซีน หรืออาหาร"
								required
								disabled={isSubmitting}
								placeholder="เช่น Amoxicillin, วัคซีนรวม, เนื้อไก่"
							/>
						)}
					</form.AppField>

					<form.Field name="allergenName">
						{(field) => (
							<div className="flex flex-wrap items-center gap-2">
								{commonAllergenPresets.map((preset) => (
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

				<div className="flex flex-col gap-4">
					<form.AppField name="reactionDescription">
						{(field) => (
							<field.TextareaField
								label="ลักษณะอาการแพ้ที่พบ"
								required
								rows={3}
								disabled={isSubmitting}
								placeholder="ระบุอาการ เช่น ลมพิษ หน้าบวม คันรุนแรง อาเจียน หายใจลำบาก..."
								className="leading-relaxed"
							/>
						)}
					</form.AppField>

					<form.Field name="reactionDescription">
						{(field) => (
							<div className="flex flex-wrap items-center gap-2">
								{commonReactionPresets.map((preset) => (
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
							label="ระดับความรุนแรงของอาการแพ้"
							disabled={isSubmitting}
							options={severityOptions.map((option) => ({
								...option,
								...getAllergySeverityVisual(option.value),
							}))}
							description={(value) => ALLERGY_SEVERITY_HINT_MAP[value]}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
