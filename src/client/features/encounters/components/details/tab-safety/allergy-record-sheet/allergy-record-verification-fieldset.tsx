import { cn } from "cn";
import {
	AlertTriangle,
	Building2,
	CheckCircle2,
	ClipboardCheck,
	FileCheck2,
	HelpCircle,
	Info,
	ShieldAlert,
	Stethoscope,
	UserRound,
} from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
import {
	ALLERGY_SEVERITY_HINT_MAP,
	ALLERGY_VERIFICATION_DESCRIPTION_MAP,
} from "#/client/features/encounters/models/encounters-safety-forms.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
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
	PetAllergySeverityDto,
	PetClinicalDataSourceDto,
} from "#/shared/schemas/pets/pet-enums.schema";

function getAllergySeverityVisual(severity: PetAllergySeverityDto) {
	if (severity === "LIFE_THREATENING") {
		return {
			Icon: ShieldAlert,
			activeClassName:
				"aria-pressed:bg-destructive/15 aria-pressed:text-destructive aria-pressed:border-destructive/30",
		};
	}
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
			"aria-pressed:bg-info/15 aria-pressed:text-info aria-pressed:text-info",
	};
}

function getDataSourceIcon(source: PetClinicalDataSourceDto) {
	if (source === "CLINICIAN_OBSERVED") return Stethoscope;
	if (source === "TEST_CONFIRMED") return FileCheck2;
	if (source === "EXTERNAL_RECORD") return Building2;
	return UserRound;
}

export function AllergyRecordVerificationFieldset() {
	const {
		form,
		canChooseConfirmed,
		severityOptions,
		dataSourceOptions,
		verificationOptions,
		clearSubmitError,
		isSubmitting,
	} = useAllergyRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ClipboardCheck aria-hidden="true" />
				<span>ระดับความรุนแรง แหล่งที่มา และการยืนยัน</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="severity">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>ระดับความรุนแรงของอาการแพ้</AppFieldLabel>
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
									const { Icon, activeClassName } = getAllergySeverityVisual(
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
								{ALLERGY_SEVERITY_HINT_MAP[field.state.value]}
							</AppFieldDescription>
						</Field>
					)}
				</form.Field>

				{canChooseConfirmed ? (
					<form.Field name="verificationStatus">
						{(field) => (
							<Field className="gap-2">
								<AppFieldLabel>สถานะการยืนยันทางคลินิก</AppFieldLabel>
								<RadioGroup
									value={field.state.value}
									onValueChange={(nextValue) => {
										const matched = verificationOptions.find(
											(option) => option.value === nextValue,
										);
										if (matched) {
											clearSubmitError();
											field.handleChange(matched.value);
										}
									}}
									className="grid grid-cols-1 gap-3 sm:grid-cols-2"
								>
									{verificationOptions.map((option) => {
										const optionId = `allergy-verification-${option.value}`;
										const isSelected = field.state.value === option.value;
										const Icon =
											option.value === "CONFIRMED" ? CheckCircle2 : HelpCircle;

										return (
											<AppFieldLabel
												key={option.value}
												htmlFor={optionId}
												className="h-full cursor-pointer"
											>
												<Field
													orientation="horizontal"
													data-disabled={isSubmitting}
													className="w-full items-center justify-between gap-2"
												>
													<div className="flex min-w-0 items-center gap-3">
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
														<FieldContent className="gap-0">
															<AppFieldTitle>{option.label}</AppFieldTitle>
															<AppFieldDescription>
																{
																	ALLERGY_VERIFICATION_DESCRIPTION_MAP[
																		option.value
																	]
																}
															</AppFieldDescription>
														</FieldContent>
													</div>
													<RadioGroupItem
														value={option.value}
														id={optionId}
														disabled={isSubmitting}
													/>
												</Field>
											</AppFieldLabel>
										);
									})}
								</RadioGroup>
							</Field>
						)}
					</form.Field>
				) : (
					<AppAlert
						alertType="info"
						title="บันทึกเป็นรายการรอยืนยันโดยอัตโนมัติ"
						description="ผู้ช่วยสัตวแพทย์สามารถลงประวัติแพ้เพื่อให้ทีมเฝ้าระวังได้ทันที โดยสัตวแพทย์จะตรวจสอบและกดยืนยันอีกครั้ง"
					/>
				)}

				<form.Field name="dataSource">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>แหล่งที่มาของข้อมูล</AppFieldLabel>
							<ToggleGroup
								multiple={false}
								spacing={2}
								value={[field.state.value]}
								onValueChange={(nextValues) => {
									const matched = dataSourceOptions.find(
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
								{dataSourceOptions.map((option) => {
									const Icon = getDataSourceIcon(option.value);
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

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="identifiedDate">
						{(field) => (
							<field.DateField
								label="วันที่พบหรือเริ่มบันทึกประวัติแพ้"
								disableFuture
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<form.AppField name="notes">
						{(field) => (
							<field.TextareaField
								label="หมายเหตุเพิ่มเติม (ถ้ามี)"
								rows={2}
								disabled={isSubmitting}
								placeholder="เช่น ยาทางเลือกที่เคยใช้ได้ผล หรือรายละเอียดการรักษา..."
								className="leading-relaxed"
							/>
						)}
					</form.AppField>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
