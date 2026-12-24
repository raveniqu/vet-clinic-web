import { cn } from "cn";
import {
	Ambulance,
	ClipboardCheck,
	FileText,
	HeartPulse,
	Syringe,
} from "lucide-react";
import { useMedicalDocumentFormContext } from "#/client/features/encounters/contexts/medical-document-form.context";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type { EncounterDocumentTypeDto } from "#/shared/schemas/encounters/encounter-enums.schema";

function getDocumentTypeIcon(type: EncounterDocumentTypeDto) {
	if (type === "DISCHARGE_SUMMARY") return ClipboardCheck;
	if (type === "REFERRAL_LETTER") return Ambulance;
	if (type === "HEALTH_CERTIFICATE") return HeartPulse;
	if (type === "VACCINATION_CERTIFICATE") return Syringe;
	return FileText;
}

export function MedicalDocumentTypeFieldset() {
	const {
		form,
		selectedDocumentType,
		documentTypeOptions,
		commonReferralHospitals,
		handleDocumentTypeChange,
		selectReferralHospitalPreset,
		isSubmitting,
	} = useMedicalDocumentFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText aria-hidden="true" />
				<span>ประเภทเอกสารและปลายทาง</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.AppField name="documentType">
					{(field) => (
						<field.ToggleGroupField
							label="ประเภทเอกสารทางการแพทย์"
							required
							disabled={isSubmitting}
							options={documentTypeOptions.map((option) => ({
								...option,
								icon: getDocumentTypeIcon(option.value),
							}))}
							onValueChange={handleDocumentTypeChange}
						/>
					)}
				</form.AppField>

				{selectedDocumentType === "REFERRAL_LETTER" ? (
					<div className="flex flex-col gap-4">
						<form.AppField name="referredHospitalName">
							{(field) => (
								<field.TextField
									label="ชื่อโรงพยาบาลสัตว์ปลายทาง"
									required
									disabled={isSubmitting}
									placeholder="ระบุชื่อโรงพยาบาลสัตว์หรือศูนย์ส่งต่อเฉพาะทาง"
								/>
							)}
						</form.AppField>

						<form.Field name="referredHospitalName">
							{(field) => (
								<div className="flex flex-wrap items-center gap-2">
									{commonReferralHospitals.map((hospitalName) => (
										<Button
											key={hospitalName}
											type="button"
											size="xs"
											variant="outline"
											disabled={isSubmitting}
											aria-pressed={field.state.value === hospitalName}
											onClick={() => selectReferralHospitalPreset(hospitalName)}
											className={cn(
												BUTTON_TRANSLUCENT_HOVER,
												"aria-pressed:bg-primary/15 aria-pressed:text-primary",
											)}
										>
											{hospitalName}
										</Button>
									))}
								</div>
							)}
						</form.Field>
					</div>
				) : null}
			</FieldContent>
		</AppFieldSet>
	);
}
