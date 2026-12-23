import {
	Building2,
	CheckCircle2,
	ClipboardCheck,
	FileCheck2,
	HelpCircle,
	Stethoscope,
	UserRound,
} from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
import { ALLERGY_VERIFICATION_DESCRIPTION_MAP } from "#/client/features/encounters/models/encounters-safety-forms.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type { PetClinicalDataSourceDto } from "#/shared/schemas/pets/pet-enums.schema";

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
		dataSourceOptions,
		verificationOptions,
		clearSubmitError,
		isSubmitting,
	} = useAllergyRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ClipboardCheck aria-hidden="true" />
				<span>สถานะการยืนยันและแหล่งที่มา</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				{canChooseConfirmed ? (
					<form.AppField name="verificationStatus">
						{(field) => (
							<field.RadioGroupField
								label="สถานะการยืนยันทางคลินิก"
								disabled={isSubmitting}
								options={verificationOptions.map((option) => ({
									value: option.value,
									label: option.label,
									description:
										ALLERGY_VERIFICATION_DESCRIPTION_MAP[option.value],
									icon:
										option.value === "CONFIRMED" ? CheckCircle2 : HelpCircle,
								}))}
								onValueChange={clearSubmitError}
							/>
						)}
					</form.AppField>
				) : (
					<AppAlert
						alertType="info"
						title="บันทึกเป็นรายการรอยืนยันโดยอัตโนมัติ"
						description="ผู้ช่วยสัตวแพทย์สามารถลงประวัติแพ้เพื่อให้ทีมเฝ้าระวังได้ทันที โดยสัตวแพทย์จะตรวจสอบและกดยืนยันอีกครั้ง"
					/>
				)}

				<form.AppField name="dataSource">
					{(field) => (
						<field.ToggleGroupField
							label="แหล่งที่มาของข้อมูล"
							disabled={isSubmitting}
							options={dataSourceOptions.map((option) => ({
								...option,
								icon: getDataSourceIcon(option.value),
							}))}
							onValueChange={clearSubmitError}
						/>
					)}
				</form.AppField>

				<div className="w-full sm:max-w-xs">
					<form.AppField name="identifiedDate">
						{(field) => (
							<field.DateField
								label="วันที่พบหรือเริ่มบันทึกประวัติแพ้"
								disableFuture
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
