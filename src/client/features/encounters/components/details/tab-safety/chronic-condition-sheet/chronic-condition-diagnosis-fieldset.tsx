import {
	Activity,
	Building2,
	FileCheck2,
	HelpCircle,
	ShieldCheck,
	Sparkles,
	Stethoscope,
	UserRound,
} from "lucide-react";
import { useChronicConditionFormContext } from "#/client/features/encounters/contexts/chronic-condition-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";
import type {
	PetChronicConditionStatusDto,
	PetClinicalDataSourceDto,
} from "#/shared/schemas/pets/pet-enums.schema";

function getConditionStatusIcon(
	status: Extract<
		PetChronicConditionStatusDto,
		"ACTIVE" | "SUSPECTED" | "CONTROLLED" | "IN_REMISSION"
	>,
) {
	if (status === "ACTIVE") return Activity;
	if (status === "SUSPECTED") return HelpCircle;
	if (status === "CONTROLLED") return ShieldCheck;
	return Sparkles;
}

function getDataSourceIcon(source: PetClinicalDataSourceDto) {
	if (source === "CLINICIAN_OBSERVED") return Stethoscope;
	if (source === "TEST_CONFIRMED") return FileCheck2;
	if (source === "EXTERNAL_RECORD") return Building2;
	return UserRound;
}

export function ChronicConditionDiagnosisFieldset() {
	const {
		form,
		canChooseConfirmedStatus,
		activeDataSource,
		isInClinicDataSource,
		handleDataSourceChange,
		vetSelectOptions,
		statusOptions,
		dataSourceOptions,
		clearSubmitError,
		isSubmitting,
	} = useChronicConditionFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Stethoscope aria-hidden="true" />
				<span>สถานะการดูแลและประวัติการวินิจฉัย</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				{canChooseConfirmedStatus ? (
					<form.AppField name="conditionStatus">
						{(field) => (
							<field.ToggleGroupField
								label="สถานะโรคประจำตัว"
								disabled={isSubmitting}
								options={statusOptions.map((option) => ({
									...option,
									icon: getConditionStatusIcon(option.value),
								}))}
								onValueChange={clearSubmitError}
							/>
						)}
					</form.AppField>
				) : (
					<AppAlert
						alertType="info"
						title="บันทึกเป็นรายการรอยืนยันโดยอัตโนมัติ"
						description="ผู้ช่วยสัตวแพทย์สามารถบันทึกภาวะสงสัยเพื่อให้สัตวแพทย์ตรวจสอบผลตรวจและยืนยันสถานะการรักษาต่อเนื่อง"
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
							onValueChange={(nextValue) => {
								clearSubmitError();
								handleDataSourceChange(nextValue);
							}}
						/>
					)}
				</form.AppField>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="diagnosedDate">
						{(field) => (
							<field.DateField
								label="วันที่วินิจฉัยหรือทราบอาการ"
								disableFuture
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					{isInClinicDataSource ? (
						<form.AppField name="diagnosedByStaffId">
							{(field) => (
								<field.SelectField
									label="สัตวแพทย์ผู้วินิจฉัย (ในคลินิก)"
									options={vetSelectOptions}
									placeholder="เลือกสัตวแพทย์ผู้วินิจฉัย"
									description="ตั้งค่าเริ่มต้นจากสัตวแพทย์ประจำเคสปัจจุบัน"
									disabled={isSubmitting}
								/>
							)}
						</form.AppField>
					) : (
						<form.AppField name="diagnosedByName">
							{(field) => (
								<field.TextField
									label="ชื่อสัตวแพทย์ผู้วินิจฉัยจากคลินิกเดิม (ถ้ามี)"
									disabled={isSubmitting}
									placeholder="เช่น น.สพ. สมชาย ใจดี"
								/>
							)}
						</form.AppField>
					)}
				</div>

				{!isInClinicDataSource ? (
					<form.AppField name="externalClinicName">
						{(field) => (
							<field.TextField
								label={
									activeDataSource === "EXTERNAL_RECORD"
										? "สถานพยาบาลสัตว์เดิมที่วินิจฉัย (แนะนำระบุ)"
										: "สถานพยาบาลสัตว์เดิม (ถ้ามี)"
								}
								disabled={isSubmitting}
								placeholder="ระบุชื่อโรงพยาบาลสัตว์หรือคลินิกที่เคยรักษามาก่อน"
							/>
						)}
					</form.AppField>
				) : null}
			</FieldContent>
		</AppFieldSet>
	);
}
