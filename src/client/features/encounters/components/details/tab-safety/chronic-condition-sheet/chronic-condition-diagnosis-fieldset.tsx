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
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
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
					<form.Field name="conditionStatus">
						{(field) => (
							<Field className="gap-2">
								<AppFieldLabel>สถานะโรคประจำตัว</AppFieldLabel>
								<ToggleGroup
									multiple={false}
									spacing={2}
									value={[field.state.value]}
									onValueChange={(nextValues) => {
										const matched = statusOptions.find(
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
									{statusOptions.map((option) => {
										const Icon = getConditionStatusIcon(option.value);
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
				) : (
					<AppAlert
						alertType="info"
						title="บันทึกเป็นรายการรอยืนยันโดยอัตโนมัติ"
						description="ผู้ช่วยสัตวแพทย์สามารถบันทึกภาวะสงสัยเพื่อให้สัตวแพทย์ตรวจสอบผลตรวจและยืนยันสถานะการรักษาต่อเนื่อง"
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
					<form.AppField name="diagnosedDate">
						{(field) => (
							<field.DateField
								label="วันที่วินิจฉัยหรือทราบอาการ"
								disableFuture
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>

					<form.AppField name="diagnosedByName">
						{(field) => (
							<field.TextField
								label="ชื่อสัตวแพทย์ผู้วินิจฉัย (ถ้ามี)"
								disabled={isSubmitting}
								placeholder="เช่น น.สพ. สมชาย ใจดี"
							/>
						)}
					</form.AppField>
				</div>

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
			</FieldContent>
		</AppFieldSet>
	);
}
