import { cn } from "cn";
import { AlertTriangle, ContactRound } from "lucide-react";
import { useOwnerIdentityContactForm } from "#/client/features/owners/hooks/use-owner-identity-contact-form";
import {
	INDIVIDUAL_PREFIX_SELECT_ITEMS,
	JURISTIC_PREFIX_SELECT_ITEMS,
} from "#/client/features/owners/models/owner-form.model";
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
import { formatTaxId } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function OwnerIdentityFieldset() {
	const {
		values,
		errors,
		isJuristic,
		duplicateTaxIdOwner,
		handlePrefixChange,
		handleFirstNameChange,
		handleLastNameChange,
		handleTaxIdChange,
	} = useOwnerIdentityContactForm();

	const prefixItems = isJuristic
		? JURISTIC_PREFIX_SELECT_ITEMS
		: INDIVIDUAL_PREFIX_SELECT_ITEMS;

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<ContactRound aria-hidden="true" />
				<span>ข้อมูลระบุตัวตน</span>
			</AppFieldLegend>

			<div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-12">
				<Field
					data-invalid={Boolean(errors.prefix)}
					className={cn("gap-2 sm:col-span-3", isJuristic && "sm:col-span-4")}
				>
					<AppFieldLabel htmlFor="owner-prefix">
						<span>{isJuristic ? "ประเภทองค์กร" : "คำนำหน้า"}</span>
						<span className="font-bold text-destructive">*</span>
					</AppFieldLabel>
					<Select
						key={isJuristic ? "prefix-juristic" : "prefix-individual"}
						value={values.prefix}
						items={prefixItems}
						onValueChange={handlePrefixChange}
					>
						<AppSelectTrigger
							id="owner-prefix"
							className="w-full gap-2"
							aria-invalid={Boolean(errors.prefix)}
							aria-describedby={
								errors.prefix ? "owner-prefix-error" : undefined
							}
						>
							<SelectValue />
						</AppSelectTrigger>
						<AppSelectContent>
							{prefixItems.map((item) => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</AppSelectContent>
					</Select>
					{errors.prefix ? (
						<AppFieldError id="owner-prefix-error">
							{errors.prefix}
						</AppFieldError>
					) : null}
				</Field>

				<Field
					data-invalid={Boolean(errors.firstName)}
					className={cn(
						"gap-2",
						isJuristic ? "sm:col-span-8" : "sm:col-span-4",
					)}
				>
					<AppFieldLabel htmlFor="owner-first-name">
						<span>{isJuristic ? "ชื่อองค์กร / นิติบุคคล" : "ชื่อจริง"}</span>
						<span className="font-bold text-destructive">*</span>
					</AppFieldLabel>
					<AppInput
						id="owner-first-name"
						value={values.firstName}
						onChange={handleFirstNameChange}
						placeholder={isJuristic ? "เช่น บริษัท สยามเพ็ท จำกัด" : "เช่น เอกนิติ"}
						aria-invalid={Boolean(errors.firstName)}
						aria-describedby={
							errors.firstName ? "owner-first-name-error" : undefined
						}
					/>
					{errors.firstName ? (
						<AppFieldError id="owner-first-name-error">
							{errors.firstName}
						</AppFieldError>
					) : null}
				</Field>

				{!isJuristic ? (
					<Field
						data-invalid={Boolean(errors.lastName)}
						className="gap-2 sm:col-span-5"
					>
						<AppFieldLabel htmlFor="owner-last-name">
							<span>นามสกุล</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<AppInput
							id="owner-last-name"
							value={values.lastName}
							onChange={handleLastNameChange}
							placeholder="เช่น เลี้ยงหมา"
							aria-invalid={Boolean(errors.lastName)}
							aria-describedby={
								errors.lastName ? "owner-last-name-error" : undefined
							}
						/>
						{errors.lastName ? (
							<AppFieldError id="owner-last-name-error">
								{errors.lastName}
							</AppFieldError>
						) : null}
					</Field>
				) : null}

				{isJuristic ? (
					<Field
						data-invalid={Boolean(errors.taxId)}
						className="col-span-full gap-2"
					>
						<AppFieldLabel htmlFor="owner-tax-id">
							<span>เลขประจำตัวผู้เสียภาษีนิติบุคคล (13 หลัก)</span>
							<span className="font-bold text-destructive">*</span>
						</AppFieldLabel>
						<AppInput
							id="owner-tax-id"
							value={formatTaxId(values.taxId)}
							inputMode="numeric"
							maxLength={17}
							onChange={handleTaxIdChange}
							placeholder="0-XXXX-XXXXX-XX-X"
							aria-invalid={Boolean(errors.taxId)}
							aria-describedby={errors.taxId ? "owner-tax-id-error" : undefined}
							className="tracking-wide"
						/>
						{errors.taxId ? (
							<AppFieldError id="owner-tax-id-error">
								{errors.taxId}
							</AppFieldError>
						) : null}
						{duplicateTaxIdOwner ? (
							<Alert
								variant="destructive"
								className="mt-2 gap-2 has-[>svg]:gap-x-4"
							>
								<AlertTriangle className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									พบเลขประจำตัวผู้เสียภาษีซ้ำในระบบ
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									ตรงกับลูกค้า: <strong>{duplicateTaxIdOwner.displayName}</strong>{" "}
									({duplicateTaxIdOwner.ownerCode}) กรุณาตรวจสอบก่อนบันทึก
								</AlertDescription>
							</Alert>
						) : null}
					</Field>
				) : null}
			</div>
		</AppFieldSet>
	);
}
