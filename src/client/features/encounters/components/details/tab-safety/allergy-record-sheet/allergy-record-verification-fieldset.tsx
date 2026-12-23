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
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import type { AppToggleTone } from "#/client/shared/components/app-toggle-group";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type {
	PetAllergySeverityDto,
	PetClinicalDataSourceDto,
} from "#/shared/schemas/pets/pet-enums.schema";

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
