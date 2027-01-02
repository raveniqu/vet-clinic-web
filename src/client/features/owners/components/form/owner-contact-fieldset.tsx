import { AlertTriangle, Phone } from "lucide-react";
import { useOwnerIdentityContactForm } from "#/client/features/owners/hooks/use-owner-identity-contact-form";
import { ACQUISITION_CHANNEL_SELECT_ITEMS } from "#/client/features/owners/models/owner-form.model";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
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
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function OwnerContactFieldset() {
	const {
		values,
		errors,
		duplicatePhoneOwner,
		handlePhoneNumberChange,
		handleLineIdChange,
		handleEmailChange,
		handleAcquisitionChannelChange,
	} = useOwnerIdentityContactForm();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Phone aria-hidden="true" />
				<span>ข้อมูลการติดต่อ</span>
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
					<Field data-invalid={Boolean(errors.phoneNumber)} className="gap-2">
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
							className="tracking-wide"
						/>
						{errors.phoneNumber ? (
							<AppFieldError id="owner-phone-number-error">
								{errors.phoneNumber}
							</AppFieldError>
						) : null}
					</Field>

					<Field
						data-invalid={Boolean(errors.acquisitionChannel)}
						className="gap-2"
					>
						<AppFieldLabel htmlFor="owner-acquisition-channel">
							<span>รู้จักคลินิกจากช่องทางใด?</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<Select
							value={values.acquisitionChannel}
							items={ACQUISITION_CHANNEL_SELECT_ITEMS}
							onValueChange={handleAcquisitionChannelChange}
						>
							<AppSelectTrigger
								id="owner-acquisition-channel"
								className="w-full gap-2"
								aria-invalid={Boolean(errors.acquisitionChannel)}
								aria-describedby={
									errors.acquisitionChannel
										? "owner-acquisition-channel-error"
										: undefined
								}
							>
								<SelectValue />
							</AppSelectTrigger>
							<AppSelectContent>
								{ACQUISITION_CHANNEL_SELECT_ITEMS.map((item) => (
									<SelectItem key={item.value} value={item.value}>
										{item.label}
									</SelectItem>
								))}
							</AppSelectContent>
						</Select>
						{errors.acquisitionChannel ? (
							<AppFieldError id="owner-acquisition-channel-error">
								{errors.acquisitionChannel}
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
