import { ShieldCheck } from "lucide-react";
import { useOwnerPdpaForm } from "#/client/features/owners/hooks/use-owner-pdpa-form";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";

export function OwnerPdpaFieldset() {
	const { values, errors, handleAppointmentChange } = useOwnerPdpaForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ShieldCheck aria-hidden="true" />
				<span>การคุ้มครองข้อมูลส่วนบุคคล</span>
			</AppFieldLegend>
			<FieldGroup className="gap-4">
				<Field
					orientation="horizontal"
					data-invalid={Boolean(errors.privacyPolicy)}
					className="items-start gap-3"
				>
					<Checkbox
						id="pdpa-privacy-policy"
						checked={values.privacyPolicy}
						disabled
						aria-invalid={Boolean(errors.privacyPolicy)}
						aria-describedby={
							errors.privacyPolicy ? "pdpa-privacy-policy-error" : undefined
						}
						className="mt-1"
					/>
					<div className="flex flex-col gap-1">
						<AppFieldLabel
							htmlFor="pdpa-privacy-policy"
							className="flex cursor-not-allowed flex-col items-start gap-1"
						>
							<AppFieldTitle>
								รับทราบนโยบายความเป็นส่วนตัวและนโยบายการรักษาพยาบาลสัตว์
							</AppFieldTitle>
							<AppFieldDescription>
								จำเป็นสำหรับการเปิดประวัติเวชระเบียนสัตว์เลี้ยงตามมาตรฐานของคลินิก
							</AppFieldDescription>
						</AppFieldLabel>
						{errors.privacyPolicy ? (
							<AppFieldError id="pdpa-privacy-policy-error">
								{errors.privacyPolicy}
							</AppFieldError>
						) : null}
					</div>
				</Field>

				<Field orientation="horizontal" className="items-start gap-3">
					<Checkbox
						id="pdpa-appointment"
						checked={values.appointment}
						onCheckedChange={handleAppointmentChange}
						className="mt-1"
					/>
					<AppFieldLabel
						htmlFor="pdpa-appointment"
						className="cursor-pointer leading-relaxed"
					>
						<AppFieldTitle className="leading-relaxed">
							ยินยอมให้แจ้งเตือนนัดหมาย การฉีดวัคซีน และผลตรวจทางห้องปฏิบัติการ
						</AppFieldTitle>
					</AppFieldLabel>
				</Field>
			</FieldGroup>
		</AppFieldSet>
	);
}
