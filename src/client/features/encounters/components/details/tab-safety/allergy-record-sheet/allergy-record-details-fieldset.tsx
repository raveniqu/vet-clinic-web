import { cn } from "cn";
import {
	FlaskConical,
	Pill,
	ShieldAlert,
	Sparkles,
	Syringe,
	Trees,
	Utensils,
} from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
import {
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
import type { PetAllergyTypeDto } from "#/shared/schemas/pets/pet-enums.schema";

function getAllergyTypeIcon(type: PetAllergyTypeDto) {
	if (type === "MEDICATION") return Pill;
	if (type === "VACCINE") return Syringe;
	if (type === "FOOD") return Utensils;
	if (type === "CHEMICAL") return FlaskConical;
	if (type === "ENVIRONMENTAL") return Trees;
	return Sparkles;
}

export function AllergyRecordDetailsFieldset() {
	const {
		form,
		allergyTypeOptions,
		commonAllergenPresets,
		commonReactionPresets,
		clearSubmitError,
		isSubmitting,
	} = useAllergyRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ShieldAlert aria-hidden="true" />
				<span>ข้อมูลสารก่อภูมิแพ้และอาการที่พบ</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="allergyType">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>ประเภทการแพ้</AppFieldLabel>
							<ToggleGroup
								multiple={false}
								spacing={2}
								value={[field.state.value]}
								onValueChange={(nextValues) => {
									const matched = allergyTypeOptions.find(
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
								{allergyTypeOptions.map((option) => {
									const Icon = getAllergyTypeIcon(option.value);
									return (
										<AppToggleGroupItem
											key={option.value}
											value={option.value}
											disabled={isSubmitting}
											className="aria-pressed:border-primary/30 aria-pressed:bg-primary/15 aria-pressed:text-primary"
										>
											<Icon aria-hidden="true" />
											<span>{option.label}</span>
										</AppToggleGroupItem>
									);
								})}
							</ToggleGroup>
						</Field>
					)}
				</form.Field>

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

				<form.AppField name="relatedProductName">
					{(field) => (
						<field.TextField
							label="ชื่อผลิตภัณฑ์หรือกลุ่มยาที่เกี่ยวข้อง (ถ้ามี)"
							disabled={isSubmitting}
							placeholder="เช่น ยากลุ่ม Penicillin หรือชื่อการค้าเฉพาะ"
						/>
					)}
				</form.AppField>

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
			</FieldContent>
		</AppFieldSet>
	);
}
