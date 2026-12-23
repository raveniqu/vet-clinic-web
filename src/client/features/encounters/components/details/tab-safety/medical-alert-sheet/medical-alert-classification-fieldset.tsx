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
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import type { AppToggleTone } from "#/client/shared/components/app-toggle-group";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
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

function getAlertSeverityVisual(severity: PetMedicalAlertSeverityDto): {
	icon: typeof ShieldAlert;
	tone: AppToggleTone;
} {
	if (severity === "CRITICAL" || severity === "HIGH") {
		return {
			icon: ShieldAlert,
			tone: "destructive",
		};
	}
	if (severity === "WARNING") {
		return {
			icon: AlertTriangle,
			tone: "warning",
		};
	}
	return {
		icon: Info,
		tone: "info",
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
				<form.AppField name="category">
					{(field) => (
						<field.RadioGroupField
							label="หมวดหมู่ข้อควรระวังทางการแพทย์"
							disabled={isSubmitting}
							options={categoryOptions.map((option) => ({
								value: option.value,
								label: option.label,
								description: ALERT_CATEGORY_DESCRIPTION_MAP[option.value],
								icon: getAlertCategoryIcon(option.value),
							}))}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>

				<form.AppField name="severity">
					{(field) => (
						<field.ToggleGroupField
							label="ระดับความเร่งด่วนของคำเตือน"
							disabled={isSubmitting}
							options={severityOptions.map((option) => ({
								...option,
								...getAlertSeverityVisual(option.value),
							}))}
							description={(value) => MEDICAL_ALERT_SEVERITY_HINT_MAP[value]}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
