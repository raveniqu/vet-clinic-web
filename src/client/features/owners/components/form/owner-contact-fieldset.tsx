import { AlertTriangle, Phone } from "lucide-react";
import { useOwnerIdentityContactForm } from "#/client/features/owners/hooks/use-owner-identity-contact-form";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";

export function OwnerContactFieldset() {
	const {
		values,
		errors,
		duplicatePhoneOwner,
		handlePhoneNumberChange,
		handleLineIdChange,
		handleEmailChange,
	} = useOwnerIdentityContactForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Phone aria-hidden="true" />
				<span>ช่องทางการติดต่อ</span>
			</AppFieldLegend>
			<FieldContent className="flex flex-col gap-4">
				{duplicatePhoneOwner ? (
					<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
						<AlertTriangle className="size-4" aria-hidden="true" />
						<AlertTitle className="text-sm font-semibold">
							พบเบอร์โทรศัพท์ซ้ำในระบบ
						</AlertTitle>
						<AlertDescription className="text-sm leading-relaxed">
							เบอร์โทรศัพท์นี้ตรงกับลูกค้า:{" "}
							<strong>{duplicatePhoneOwner.displayName}</strong> (
							{duplicatePhoneOwner.ownerCode}) กรุณาตรวจสอบก่อนสร้างหรือบันทึกข้อมูล
						</AlertDescription>
					</Alert>
				) : null}
				<FieldGroup className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
					<Field
						data-invalid={Boolean(errors.phoneNumber)}
						className="gap-2 sm:col-span-2"
					>
						<AppFieldLabel htmlFor="owner-phone-number">
							<span>เบอร์โทรศัพท์</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<AppInput
							id="owner-phone-number"
							type="tel"
							inputMode="numeric"
							maxLength={12}
							value={formatPhoneNumber(values.phoneNumber)}
							onChange={handlePhoneNumberChange}
							placeholder="08X-XXX-XXXX"
							aria-invalid={Boolean(errors.phoneNumber)}
							aria-describedby={
								errors.phoneNumber ? "owner-phone-number-error" : undefined
							}
							className="tracking-wide sm:max-w-sm"
						/>
						{errors.phoneNumber ? (
							<AppFieldError id="owner-phone-number-error">
								{errors.phoneNumber}
							</AppFieldError>
						) : null}
					</Field>

					<Field data-invalid={Boolean(errors.lineId)} className="gap-2">
						<AppFieldLabel htmlFor="owner-line-id">LINE ID</AppFieldLabel>
						<AppInput
							id="owner-line-id"
							value={values.lineId}
							onChange={handleLineIdChange}
							placeholder="เช่น a.line"
							aria-invalid={Boolean(errors.lineId)}
							aria-describedby={
								errors.lineId ? "owner-line-id-error" : undefined
							}
						/>
						{errors.lineId ? (
							<AppFieldError id="owner-line-id-error">
								{errors.lineId}
							</AppFieldError>
						) : null}
					</Field>

					<Field data-invalid={Boolean(errors.email)} className="gap-2">
						<AppFieldLabel htmlFor="owner-email">อีเมล</AppFieldLabel>
						<AppInput
							id="owner-email"
							type="email"
							value={values.email}
							onChange={handleEmailChange}
							placeholder="example@email.com"
							aria-invalid={Boolean(errors.email)}
							aria-describedby={errors.email ? "owner-email-error" : undefined}
						/>
						{errors.email ? (
							<AppFieldError id="owner-email-error">
								{errors.email}
							</AppFieldError>
						) : null}
					</Field>
				</FieldGroup>
			</FieldContent>
		</AppFieldSet>
	);
}
