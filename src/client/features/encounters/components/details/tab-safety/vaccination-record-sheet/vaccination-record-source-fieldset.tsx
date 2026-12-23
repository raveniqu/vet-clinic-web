import { cn } from "cn";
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
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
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
				<form.Field name="source">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>แหล่งที่มาของการรับบริการ</AppFieldLabel>
							<RadioGroup
								value={field.state.value}
								onValueChange={(nextValue) => {
									const matched = sourceOptions.find(
										(option) => option.value === nextValue,
									);
									if (matched) {
										handleSourceChange(matched.value);
									}
								}}
								className="grid grid-cols-1 gap-3 md:grid-cols-3"
							>
								{sourceOptions.map((option) => {
									const optionId = `vaccine-source-${option.value}`;
									const isSelected = field.state.value === option.value;
									const isDisabled =
										isSubmitting ||
										(isFulfillPlanMode && option.value !== "IN_CLINIC");
									const Icon = getSourceIcon(option.value);

									return (
										<AppFieldLabel
											key={option.value}
											htmlFor={optionId}
											className="h-full cursor-pointer"
										>
											<Field
												orientation="horizontal"
												data-disabled={isDisabled}
												className="w-full items-start justify-between gap-2"
											>
												<div className="flex min-w-0 items-start gap-3">
													<div
														className={cn(
															"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
															isSelected
																? "bg-primary text-primary-foreground"
																: "bg-muted text-muted-foreground",
														)}
													>
														<Icon className="size-4" aria-hidden="true" />
													</div>
													<FieldContent className="gap-1">
														<AppFieldTitle>{option.label}</AppFieldTitle>
														<AppFieldDescription>
															{VACCINATION_SOURCE_DESCRIPTION_MAP[option.value]}
														</AppFieldDescription>
													</FieldContent>
												</div>
												<RadioGroupItem
													value={option.value}
													id={optionId}
													disabled={isDisabled}
												/>
											</Field>
										</AppFieldLabel>
									);
								})}
							</RadioGroup>
						</Field>
					)}
				</form.Field>

				<form.Field name="category">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>หมวดหมู่โปรแกรมป้องกันโรค</AppFieldLabel>
							<ToggleGroup
								multiple={false}
								spacing={2}
								value={[field.state.value]}
								onValueChange={(nextValues) => {
									const matched = categoryOptions.find(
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
								{categoryOptions.map((option) => {
									const Icon = getPreventiveCategoryIcon(option.value);
									return (
										<AppToggleGroupItem
											key={option.value}
											value={option.value}
											disabled={isSubmitting}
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
						<form.Field name="vaccineCategory">
							{(field) => {
								const firstError = extractFormErrorMessage(
									field.state.meta.errors[0],
								);
								const isInvalid = Boolean(firstError);
								const errorId = "vaccine-category-error";
								const descriptionId = "vaccine-category-description";

								return (
									<Field data-invalid={isInvalid} className="gap-2">
										<AppFieldLabel>
											<span>ความสำคัญของวัคซีน</span>
											<span className="font-bold text-destructive">*</span>
										</AppFieldLabel>
										<ToggleGroup
											multiple={false}
											spacing={2}
											aria-invalid={isInvalid}
											aria-describedby={isInvalid ? errorId : descriptionId}
											value={field.state.value ? [field.state.value] : []}
											onValueChange={(nextValues) => {
												const matched = vaccineCategoryOptions.find(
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
											{vaccineCategoryOptions.map((option) => (
												<AppToggleGroupItem
													key={option.value}
													value={option.value}
													disabled={isSubmitting}
												>
													{option.value === "CORE" ? (
														<ShieldCheck aria-hidden="true" />
													) : (
														<Sparkles aria-hidden="true" />
													)}
													<span>{option.label}</span>
												</AppToggleGroupItem>
											))}
										</ToggleGroup>
										<AppFieldDescription id={descriptionId}>
											{field.state.value
												? VACCINE_CATEGORY_DESCRIPTION_MAP[field.state.value]
												: "ระบุว่าเป็นวัคซีนหลักหรือวัคซีนทางเลือก"}
										</AppFieldDescription>
										{firstError ? (
											<AppFieldError id={errorId}>{firstError}</AppFieldError>
										) : null}
									</Field>
								);
							}}
						</form.Field>
					) : null}
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
