import { cn } from "cn";
import { ReceiptText } from "lucide-react";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import {
	Field,
	FieldContent,
	FieldGroup,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { CLINIC_PROFILE_VIEW_INPUT_CLASSNAME } from "../helpers/clinic-profile-form.helper";
import { useClinicProfileTaxForm } from "../hooks/use-clinic-profile-tax-form";

export function ProfileClinicTax() {
	const {
		formattedTaxId,
		isVatRegistered,
		vatStatusValue,
		defaultVatRate,
		errors,
		isInputDisabled,
		isViewLocked,
		handleTaxIdChange,
		handleVatStatusChange,
		handleDefaultVatRateChange,
	} = useClinicProfileTaxForm();

	const lockedClassName = isViewLocked
		? CLINIC_PROFILE_VIEW_INPUT_CLASSNAME
		: undefined;

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<ReceiptText aria-hidden="true" />
				<span>ข้อมูลภาษีและการออกใบเสร็จ</span>
			</AppFieldLegend>
			<FieldGroup className="gap-4">
				<Field
					data-invalid={Boolean(errors.taxId)}
					className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
				>
					<AppFieldLabel
						htmlFor="clinic-tax-id"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>เลขประจำตัวผู้เสียภาษี</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<AppInput
							id="clinic-tax-id"
							name="taxId"
							type="text"
							inputMode="numeric"
							maxLength={17}
							autoCorrect="off"
							spellCheck={false}
							value={formattedTaxId}
							placeholder="X-XXXX-XXXXX-XX-X (13 หลัก)"
							disabled={isInputDisabled}
							aria-invalid={Boolean(errors.taxId)}
							aria-describedby={
								errors.taxId ? "clinic-tax-id-error" : undefined
							}
							className={cn("tracking-wide sm:max-w-md", lockedClassName)}
							onChange={handleTaxIdChange}
						/>
						{errors.taxId ? (
							<AppFieldError id="clinic-tax-id-error">
								{errors.taxId}
							</AppFieldError>
						) : null}
					</FieldContent>
				</Field>

				<Field className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4">
					<AppFieldLabel
						id="clinic-vat-status-label"
						className="sm:w-44 sm:shrink-0 sm:pt-2"
					>
						<span>การจดทะเบียน VAT</span>
					</AppFieldLabel>
					<FieldContent className="min-w-0 flex-1 gap-2">
						<ToggleGroup
							id="clinic-vat-status-group"
							multiple={false}
							value={[vatStatusValue]}
							disabled={isInputDisabled}
							aria-labelledby="clinic-vat-status-label"
							onValueChange={handleVatStatusChange}
							className="flex w-full flex-wrap sm:w-fit"
						>
							<AppToggleGroupItem
								value="unregistered"
								disabled={isInputDisabled}
								className={cn(
									"h-9 flex-1 sm:flex-none",
									isViewLocked &&
										"disabled:cursor-default disabled:opacity-85 aria-pressed:bg-primary/15",
								)}
							>
								<span>ไม่ได้จดทะเบียน VAT</span>
							</AppToggleGroupItem>
							<AppToggleGroupItem
								value="registered"
								disabled={isInputDisabled}
								className={cn(
									"h-9 flex-1 sm:flex-none",
									isViewLocked &&
										"disabled:cursor-default disabled:opacity-85 aria-pressed:bg-primary/15",
								)}
							>
								<span>จดทะเบียน VAT</span>
							</AppToggleGroupItem>
						</ToggleGroup>
						<AppFieldDescription>
							ใช้กำหนดรูปแบบการคำนวณภาษีและการออกใบเสร็จรับเงิน / ใบกำกับภาษี
						</AppFieldDescription>
					</FieldContent>
				</Field>

				{isVatRegistered ? (
					<Field
						data-invalid={Boolean(errors.defaultVatRate)}
						className="flex-col items-stretch gap-2 sm:flex-row sm:items-start sm:gap-4"
					>
						<AppFieldLabel
							htmlFor="clinic-default-vat-rate"
							className="sm:w-44 sm:shrink-0 sm:pt-2"
						>
							<span>อัตราภาษีเริ่มต้น</span>
							<span className="font-bold text-destructive" aria-hidden="true">
								*
							</span>
						</AppFieldLabel>
						<FieldContent className="min-w-0 flex-1 gap-2">
							<AppInputGroup
								className={cn(
									"sm:max-w-44",
									isViewLocked &&
										"bg-muted/40 shadow-none [&_input]:disabled:cursor-default [&_input]:disabled:opacity-85",
								)}
							>
								<AppInputGroupInput
									id="clinic-default-vat-rate"
									name="defaultVatRate"
									type="text"
									inputMode="decimal"
									value={defaultVatRate}
									placeholder="7.00"
									disabled={isInputDisabled}
									aria-invalid={Boolean(errors.defaultVatRate)}
									aria-describedby={
										errors.defaultVatRate
											? "clinic-default-vat-rate-error"
											: undefined
									}
									className="tabular-nums"
									onChange={handleDefaultVatRateChange}
								/>
								<InputGroupAddon align="inline-end">
									<InputGroupText>%</InputGroupText>
								</InputGroupAddon>
							</AppInputGroup>
							{errors.defaultVatRate ? (
								<AppFieldError id="clinic-default-vat-rate-error">
									{errors.defaultVatRate}
								</AppFieldError>
							) : null}
						</FieldContent>
					</Field>
				) : null}
			</FieldGroup>
		</AppFieldSet>
	);
}
