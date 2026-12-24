import { FileText, RefreshCw } from "lucide-react";
import { useMedicalDocumentFormContext } from "#/client/features/encounters/contexts/medical-document-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function MedicalDocumentDetailsFieldset() {
	const {
		form,
		selectedDocumentType,
		selectedTypeDescription,
		documentTypeOptions,
		commonReferralHospitals,
		vetLicenseSnapshot,
		selectReferralHospitalPreset,
		recomposeFromEncounterData,
		isSubmitting,
	} = useMedicalDocumentFormContext();

	return (
		<AppFieldSet>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<AppFieldLegend>
					<FileText aria-hidden="true" />
					<span>ข้อมูลและเนื้อหาเอกสารทางการแพทย์</span>
				</AppFieldLegend>

				<Button
					type="button"
					size="xs"
					variant="outline"
					className={BUTTON_TRANSLUCENT_HOVER}
					disabled={isSubmitting}
					onClick={recomposeFromEncounterData}
				>
					<RefreshCw data-icon="inline-start" aria-hidden="true" />
					<span>ดึงข้อมูลเคสมาจัดร่างใหม่</span>
				</Button>
			</div>

			<FieldContent className="flex flex-col gap-4">
				<form.AppField name="documentType">
					{(field) => (
						<field.SelectField
							label="ประเภทเอกสารทางการแพทย์"
							options={documentTypeOptions}
							description={selectedTypeDescription}
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				{selectedDocumentType === "REFERRAL_LETTER" ? (
					<div className="flex flex-col gap-2">
						<form.AppField name="referredHospitalName">
							{(field) => (
								<field.TextField
									label="ชื่อโรงพยาบาลสัตว์ปลายทาง"
									required
									placeholder="ระบุชื่อโรงพยาบาลสัตว์หรือศูนย์ส่งต่อเฉพาะทาง"
									disabled={isSubmitting}
								/>
							)}
						</form.AppField>

						<div className="flex flex-wrap gap-2">
							{commonReferralHospitals.map((hospitalName) => (
								<Button
									key={hospitalName}
									type="button"
									size="xs"
									variant="outline"
									className={BUTTON_TRANSLUCENT_HOVER}
									disabled={isSubmitting}
									onClick={() => selectReferralHospitalPreset(hospitalName)}
								>
									{hospitalName}
								</Button>
							))}
						</div>
					</div>
				) : null}

				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="หัวเรื่องเอกสาร"
							required
							placeholder="เช่น ใบส่งตัวรักษาต่อ — เจ้าโชค"
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<form.AppField name="contentSummary">
					{(field) => (
						<field.TextareaField
							label="เนื้อหาสรุปในเอกสาร (แก้ไขเพิ่มเติมก่อนออกฉบับจริงได้)"
							required
							rows={8}
							placeholder="กรอกรายละเอียดการตรวจ สัญญาณชีพ ยาที่ให้ ผลตรวจ หรือคำแนะนำ..."
							disabled={isSubmitting}
						/>
					)}
				</form.AppField>

				<AppAlert
					alertType="info"
					title={
						vetLicenseSnapshot
							? `เลขที่ใบอนุญาตที่จะประทับบนเอกสาร: ${vetLicenseSnapshot}`
							: "ยังไม่มีเลขที่ใบอนุญาตประกอบวิชาชีพที่ใช้งานอยู่ในทะเบียนพนักงาน"
					}
					description="ระบบจะบันทึกเลขที่ใบอนุญาตประกอบวิชาชีพการสัตวแพทย์ ณ วันที่ออกเอกสารควบคู่กับชื่อผู้ออกเอกสารไว้เป็นหลักฐานถาวร"
				/>
			</FieldContent>
		</AppFieldSet>
	);
}
