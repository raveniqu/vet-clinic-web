import { FilePlus2, Scissors } from "lucide-react";
import { useSurgeryRecordFormContext } from "#/client/features/encounters/contexts/surgery-record-form.context";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { FieldContent } from "#/client/shared/shadcn/components/ui/field";

export function SurgeryRecordProcedureFieldset() {
	const {
		form,
		isEditMode,
		serviceSelectOptions,
		procedureCategoryOptions,
		grantedConsentOptions,
		consentGate,
		isBlockedByMissingConsent,
		canSwitchToConsent,
		switchToCreateConsent,
		isSubmitting,
	} = useSurgeryRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Scissors aria-hidden="true" />
				<span>บริการผ่าตัดและการตรวจสอบใบยินยอม</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<AppAlert
					alertType={
						isBlockedByMissingConsent
							? "warning"
							: consentGate.requiresConsent
								? "success"
								: "info"
					}
					title={
						isBlockedByMissingConsent
							? "เข้าเกณฑ์บังคับต้องผูกใบยินยอมลงนามก่อนเริ่ม"
							: consentGate.requiresConsent
								? "ตรวจสอบใบยินยอมเรียบร้อย"
								: "เกณฑ์ใบยินยอมตามระดับความเสี่ยง"
					}
					description={consentGate.reasonLabel}
					actions={
						isBlockedByMissingConsent && canSwitchToConsent ? (
							<Button
								type="button"
								size="xs"
								variant="outline"
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={switchToCreateConsent}
							>
								<FilePlus2 data-icon="inline-start" aria-hidden="true" />
								<span>ไปบันทึกใบยินยอมใหม่</span>
							</Button>
						) : undefined
					}
				/>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="serviceCatalogId">
						{(field) => (
							<field.SelectField
								label="บริการในทะเบียนคลินิก"
								options={serviceSelectOptions}
								disabled={isSubmitting || isEditMode}
							/>
						)}
					</form.AppField>

					<form.AppField name="procedureCategory">
						{(field) => (
							<field.SelectField
								label="หมวดหมู่หัตถการ"
								options={procedureCategoryOptions}
								disabled={isSubmitting || isEditMode}
							/>
						)}
					</form.AppField>
				</div>

				<form.AppField name="procedureName">
					{(field) => (
						<field.TextField
							label="ชื่อเฉพาะของการผ่าตัดหรือหัตถการ"
							required
							placeholder="เช่น ผ่าตัดทำหมันแมวเพศเมีย"
							disabled={isSubmitting || isEditMode}
						/>
					)}
				</form.AppField>

				<form.AppField name="treatmentConsentId">
					{(field) => (
						<field.SelectField
							label="ใบยินยอมการรักษาที่อ้างอิง"
							options={grantedConsentOptions}
							disabled={isSubmitting || isEditMode}
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
