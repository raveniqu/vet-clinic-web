import { Building2, Stethoscope } from "lucide-react";
import { useVaccinationRecordFormContext } from "#/client/features/encounters/contexts/vaccination-record-form.context";
import { formatBahtAmount } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function VaccinationRecordProviderFieldset() {
	const {
		form,
		activeSource,
		serviceSelectOptions,
		vetSelectOptions,
		selectedCoreService,
		mustAssignSupervisingVet,
		isSubmitting,
	} = useVaccinationRecordFormContext();

	if (activeSource === "IN_CLINIC") {
		return (
			<AppFieldSet>
				<AppFieldLegend>
					<Stethoscope aria-hidden="true" />
					<span>ค่าบริการคลินิกและสัตวแพทย์ผู้รับผิดชอบ</span>
				</AppFieldLegend>

				<FieldContent className="flex flex-col gap-5">
					{mustAssignSupervisingVet ? (
						<AppAlert
							alertType="warning"
							title="ต้องระบุสัตวแพทย์ผู้รับผิดชอบ"
							description="ผู้ช่วยสัตวแพทย์สามารถลงมือฉีดและบันทึกข้อมูลได้ แต่ต้องเลือกสัตวแพทย์ผู้รับผิดชอบประจำหัตถการนี้กำกับทุกครั้ง"
						/>
					) : null}

					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="serviceCatalogId">
							{(field) => (
								<field.SelectField
									label="รายการบริการจากคลังบริการกลาง *"
									options={serviceSelectOptions}
									placeholder="เลือกรายการบริการวัคซีนหรือป้องกันโรค"
									description={
										selectedCoreService
											? `ค่าบริการมาตรฐาน: ${formatBahtAmount(selectedCoreService.unitPrice)}`
											: "ระบบจะแนบราคาบริการ ณ วันที่ให้วัคซีนเพื่อส่งต่อไปยังการคิดเงิน"
									}
									disabled={isSubmitting}
								/>
							)}
						</form.AppField>

						<form.AppField name="responsibleVeterinarianId">
							{(field) => (
								<field.SelectField
									label="สัตวแพทย์ผู้รับผิดชอบ *"
									options={vetSelectOptions}
									placeholder="เลือกสัตวแพทย์ผู้รับผิดชอบ"
									description={
										mustAssignSupervisingVet
											? "จำเป็นต้องเลือกสัตวแพทย์กำกับดูแลสำหรับรายการที่ผู้ช่วยเป็นผู้ฉีด"
											: "สัตวแพทย์ผู้รับรองการให้วัคซีนในเคสนี้"
									}
									disabled={isSubmitting}
								/>
							)}
						</form.AppField>
					</div>
				</FieldContent>
			</AppFieldSet>
		);
	}

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Building2 aria-hidden="true" />
				<span>ข้อมูลคลินิกภายนอกหรือคำบอกเล่า</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="externalClinicName">
						{(field) => (
							<field.TextField
								label="ชื่อคลินิกหรือโรงพยาบาลสัตว์เดิม"
								required={activeSource === "EXTERNAL_CLINIC"}
								disabled={isSubmitting}
								placeholder="ระบุชื่อคลินิกที่ฉีดให้"
							/>
						)}
					</form.AppField>

					<form.AppField name="externalVetName">
						{(field) => (
							<field.TextField
								label="ชื่อสัตวแพทย์ในสมุดเดิม (ถ้ามี)"
								disabled={isSubmitting}
								placeholder="ระบุชื่อสัตวแพทย์หากปรากฏในสมุดวัคซีน"
							/>
						)}
					</form.AppField>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
