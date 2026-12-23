import { cn } from "cn";
import {
	AlertTriangle,
	HeartPulse,
	Info,
	Pill,
	ShieldAlert,
	TriangleAlert,
} from "lucide-react";
import { useMedicalAlertFormContext } from "#/client/features/encounters/contexts/medical-alert-form.context";
import { MEDICAL_ALERT_SEVERITY_HINT_MAP } from "#/client/features/encounters/models/encounters-safety-forms.model";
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
	PetMedicalAlertCategoryDto,
	PetMedicalAlertSeverityDto,
} from "#/shared/schemas/pets/pet-enums.schema";

const ALERT_CATEGORY_DESCRIPTION_MAP: Readonly<
	Record<PetMedicalAlertCategoryDto, string>
> = {
	MEDICATION_PRECAUTION: "ยาที่ต้องหลีกเลี่ยง ปรับขนาด หรือเฝ้าระวังเป็นพิเศษ",
	ANESTHESIA_RISK: "ข้อควรระวังหรือภาวะเสี่ยงก่อนวางยาสลบและผ่าตัด",
	INFECTIOUS_RISK: "เสี่ยงแพร่เชื้อ — เตรียมแยกตรวจหรือควบคุมการติดเชื้อ",
	HIGH_RISK_PATIENT: "ผู้ป่วยอาการวิกฤต อายุมาก หรือมีพฤติกรรมต้องระวัง",
};

function getAlertCategoryIcon(category: PetMedicalAlertCategoryDto) {
	if (category === "MEDICATION_PRECAUTION") return Pill;
	if (category === "ANESTHESIA_RISK") return ShieldAlert;
	if (category === "INFECTIOUS_RISK") return AlertTriangle;
	return HeartPulse;
}

function getAlertSeverityVisual(severity: PetMedicalAlertSeverityDto) {
	if (severity === "CRITICAL" || severity === "HIGH") {
		return {
			Icon: ShieldAlert,
			activeClassName:
				"aria-pressed:bg-destructive/15 aria-pressed:text-destructive aria-pressed:border-destructive/30",
		};
	}
	if (severity === "WARNING") {
		return {
			Icon: AlertTriangle,
			activeClassName:
				"aria-pressed:bg-warning/15 aria-pressed:text-warning aria-pressed:border-warning/30",
		};
	}
	return {
		Icon: Info,
		activeClassName:
			"aria-pressed:bg-primary/15 aria-pressed:text-primary aria-pressed:border-primary/30",
	};
}

export function MedicalAlertClassificationFieldset() {
	const {
		form,
		categoryOptions,
		severityOptions,
		clearSubmitError,
		isSubmitting,
	} = useMedicalAlertFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<TriangleAlert aria-hidden="true" />
				<span>ประเภทและความเร่งด่วนของข้อควรระวัง</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="category">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>หมวดหมู่ข้อควรระวังทางการแพทย์</AppFieldLabel>
							<RadioGroup
								value={field.state.value}
								onValueChange={(nextValue) => {
									const matched = categoryOptions.find(
										(option) => option.value === nextValue,
									);
									if (matched) {
										clearSubmitError();
										field.handleChange(matched.value);
									}
								}}
								className="grid grid-cols-1 gap-3 sm:grid-cols-2"
							>
								{categoryOptions.map((option) => {
									const optionId = `medical-alert-category-${option.value}`;
									const isSelected = field.state.value === option.value;
									const Icon = getAlertCategoryIcon(option.value);

									return (
										<AppFieldLabel
											key={option.value}
											htmlFor={optionId}
											className="h-full cursor-pointer"
										>
											<Field
												orientation="horizontal"
												data-disabled={isSubmitting}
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
															{ALERT_CATEGORY_DESCRIPTION_MAP[option.value]}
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

				<form.Field name="severity">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>ระดับความเร่งด่วนของคำเตือน</AppFieldLabel>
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
									const { Icon, activeClassName } = getAlertSeverityVisual(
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
								{MEDICAL_ALERT_SEVERITY_HINT_MAP[field.state.value]}
							</AppFieldDescription>
						</Field>
					)}
				</form.Field>
			</FieldContent>
		</AppFieldSet>
	);
}
