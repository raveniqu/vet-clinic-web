import {
	Building2,
	Pill,
	ShieldAlert,
	ShieldCheck,
	Sparkles,
	Stethoscope,
	Syringe,
	UserRound,
} from "lucide-react";
import { useVaccinationRecordFormContext } from "#/client/features/encounters/contexts/vaccination-record-form.context";
import {
	VACCINATION_SOURCE_DESCRIPTION_MAP,
	VACCINE_CATEGORY_DESCRIPTION_MAP,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type {
	PetPreventiveCategoryDto,
	PetVaccinationSourceDto,
} from "#/shared/schemas/pets/pet-enums.schema";

function getSourceIcon(source: PetVaccinationSourceDto) {
	if (source === "IN_CLINIC") return Stethoscope;
	if (source === "EXTERNAL_CLINIC") return Building2;
	return UserRound;
}

function getPreventiveCategoryIcon(category: PetPreventiveCategoryDto) {
	if (category === "VACCINE") return Syringe;
	if (category === "DEWORMING") return Pill;
	return ShieldAlert;
}

export function VaccinationRecordSourceFieldset() {
	const {
		form,
		isFulfillPlanMode,
		activeCategory,
		sourceOptions,
		categoryOptions,
		vaccineCategoryOptions,
		handleSourceChange,
		clearSubmitError,
		isSubmitting,
	} = useVaccinationRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ShieldCheck aria-hidden="true" />
				<span>แหล่งที่มาและประเภทบริการ</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="source">
					{(field) => (
						<field.RadioGroupField
							label="แหล่งที่มาของการรับบริการ"
							columns={3}
							disabled={isSubmitting}
							options={sourceOptions.map((option) => ({
								value: option.value,
								label: option.label,
								description: VACCINATION_SOURCE_DESCRIPTION_MAP[option.value],
								icon: getSourceIcon(option.value),
								disabled: isFulfillPlanMode && option.value !== "IN_CLINIC",
							}))}
							onValueChange={handleSourceChange}
						/>
					)}
				</form.AppField>

				<form.AppField name="category">
					{(field) => (
						<field.ToggleGroupField
							label="หมวดหมู่โปรแกรมป้องกันโรค"
							disabled={isSubmitting}
							options={categoryOptions.map((option) => ({
								...option,
								icon: getPreventiveCategoryIcon(option.value),
							}))}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="administeredDate">
						{(field) => (
							<field.DateField
								label="วันที่ฉีดหรือให้ยา"
								required
								disableFuture
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					{activeCategory === "VACCINE" ? (
						<form.AppField name="vaccineCategory">
							{(field) => (
								<field.ToggleGroupField
									label="ความสำคัญของวัคซีน"
									required
									disabled={isSubmitting}
									options={vaccineCategoryOptions.map((option) => ({
										...option,
										icon: option.value === "CORE" ? ShieldCheck : Sparkles,
									}))}
									description={(value) =>
										value
											? VACCINE_CATEGORY_DESCRIPTION_MAP[value]
											: "ระบุว่าเป็นวัคซีนหลักหรือวัคซีนทางเลือก"
									}
									onValueChange={clearSubmitError}
								/>
							)}
						</form.AppField>
					) : null}
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
