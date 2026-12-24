import {
	Activity,
	ClipboardList,
	FileText,
	Layers,
	Pill,
	Scissors,
	Stethoscope,
} from "lucide-react";
import { useClinicalAmendmentFormContext } from "#/client/features/encounters/contexts/clinical-amendment-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type { EncounterAmendmentTargetSectionDto } from "#/shared/schemas/encounters/encounter-enums.schema";

function getAmendmentTargetIcon(section: EncounterAmendmentTargetSectionDto) {
	if (section === "CLINICAL_NOTE") return FileText;
	if (section === "VITAL_SIGNS") return Activity;
	if (section === "DIAGNOSIS") return Stethoscope;
	if (section === "PRESCRIPTION") return Pill;
	if (section === "SURGERY_RECORD") return Scissors;
	return Layers;
}

export function ClinicalAmendmentTargetFieldset() {
	const { form, targetSectionOptions, clearSubmitError, isSubmitting } =
		useClinicalAmendmentFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ClipboardList aria-hidden="true" />
				<span>ส่วนของเวชระเบียนที่ต้องการอ้างอิง</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="targetSection">
					{(field) => (
						<field.ToggleGroupField
							label="หัวข้อที่ต้องการบันทึกเพิ่มเติม"
							required
							disabled={isSubmitting}
							options={targetSectionOptions.map((option) => ({
								...option,
								icon: getAmendmentTargetIcon(option.value),
							}))}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
