import { cn } from "cn";
import { AlertTriangle, Copy, Home, MapPinIcon, Receipt } from "lucide-react";
import { useOwnerAddressForm } from "#/client/features/owners/hooks/use-owner-address-form";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";
import { AppThaiAddressFields } from "#/client/shared/components/app-thai-address-fields";
import { formatTaxId } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function OwnerStepAddress() {
	const {
		isJuristic,
		taxId,
		taxIdError,
		duplicateTaxIdOwner,
		hasBillingAddress,
		defaultAddressType,
		residentialController,
		billingController,
		handleTaxIdChange,
		handleHasBillingAddressChange,
		handleCopyResidentialToBilling,
		handleDefaultAddressTypeChange,
	} = useOwnerAddressForm();
	const isMobile = useIsMobile();

	const taxIdDescribedBy = taxIdError
		? "owner-billing-tax-id-description owner-billing-tax-id-error"
		: "owner-billing-tax-id-description";

	return (
		<div className="flex flex-col gap-8">
			<AppFieldSet>
				<AppFieldLegend>
					<Home aria-hidden="true" />
					<span>ที่อยู่ปัจจุบัน</span>
				</AppFieldLegend>
				<AppFieldDescription>
					ไม่บังคับ หากต้องการระบุที่อยู่กรุณากรอกให้ครบทั้ง 5 ช่อง
				</AppFieldDescription>
				<AppThaiAddressFields
					idPrefix="residential"
					controller={residentialController}
					required={false}
				/>
			</AppFieldSet>

			<AppFieldSet>
				<AppFieldLegend>
					<Receipt aria-hidden="true" />
					<span>ที่อยู่สำหรับออกใบเสร็จ</span>
				</AppFieldLegend>

				<div className="flex items-center justify-between gap-2">
					<AppFieldLabel
						htmlFor="owner-has-billing-address"
						className="cursor-pointer"
					>
						เพิ่มที่อยู่ออกใบเสร็จแยกต่างหาก
					</AppFieldLabel>
					<Switch
						id="owner-has-billing-address"
						checked={hasBillingAddress}
						size={isMobile ? "sm" : "default"}
						onCheckedChange={handleHasBillingAddressChange}
					/>
				</div>

				{hasBillingAddress ? (
					<div className="flex flex-col gap-6">
						<Field data-invalid={Boolean(taxIdError)} className="gap-2">
							<AppFieldLabel htmlFor="owner-billing-tax-id">
								<span>
									{isJuristic
										? "เลขประจำตัวผู้เสียภาษีนิติบุคคล (13 หลัก)"
										: "เลขประจำตัวผู้เสียภาษี / บัตรประชาชน (13 หลัก)"}
								</span>
								{isJuristic ? (
									<span className="font-bold text-destructive">*</span>
								) : null}
							</AppFieldLabel>
							<AppInput
								id="owner-billing-tax-id"
								value={formatTaxId(taxId)}
								inputMode="numeric"
								maxLength={17}
								onChange={handleTaxIdChange}
								placeholder={
									isJuristic ? "0-XXXX-XXXXX-XX-X" : "X-XXXX-XXXXX-XX-X"
								}
								aria-invalid={Boolean(taxIdError)}
								aria-describedby={taxIdDescribedBy}
								className="tracking-wide"
							/>

							{!isJuristic ? (
								<AppFieldDescription id="owner-billing-tax-id-description">
									ใช้เมื่อต้องการออกใบกำกับภาษี
								</AppFieldDescription>
							) : null}

							{taxIdError ? (
								<AppFieldError id="owner-billing-tax-id-error">
									{taxIdError}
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
										ตรงกับลูกค้า:{" "}
										<strong>{duplicateTaxIdOwner.displayName}</strong> (
										{duplicateTaxIdOwner.ownerCode}) กรุณาตรวจสอบก่อนบันทึก
									</AlertDescription>
								</Alert>
							) : null}
						</Field>

						<div className="flex justify-end">
							<Button
								type="button"
								size="sm"
								variant="ghost"
								className={cn(
									"w-full sm:min-h-8 sm:w-auto",
									BUTTON_TRANSLUCENT_HOVER,
								)}
								onClick={handleCopyResidentialToBilling}
							>
								<Copy data-icon="inline-start" aria-hidden="true" />
								<span>คัดลอกจากที่อยู่ปัจจุบัน</span>
							</Button>
						</div>

						<AppThaiAddressFields
							idPrefix="billing"
							controller={billingController}
							addressLinePlaceholder="เช่น เลขที่อาคาร / สำนักงานสำหรับออกใบเสร็จ..."
							required={false}
						/>

						<Separator />

						<Field className="gap-2">
							<AppFieldLabel>
								<MapPinIcon className="size-4" aria-hidden="true" />
								<span>กำหนดที่อยู่หลักในการติดต่อ</span>
							</AppFieldLabel>
							<AppRadioGroup
								value={defaultAddressType}
								onValueChange={handleDefaultAddressTypeChange}
								className="gap-4"
							>
								<AppRadioCard
									value="residential"
									title="ที่อยู่ปัจจุบัน"
									description="ใช้เป็นค่าเริ่มต้นในการติดต่อ"
								/>
								<AppRadioCard
									value="billing"
									title="ที่อยู่ออกใบเสร็จ"
									description="ใช้เป็นค่าเริ่มต้นแทนที่อยู่ปัจจุบัน"
								/>
							</AppRadioGroup>
						</Field>
					</div>
				) : (
					<AppFieldDescription>
						เปิดใช้งานเมื่อต้องการกรอกเลขประจำตัวผู้เสียภาษีสำหรับออกใบกำกับภาษี
						หรือระบุที่อยู่ออกใบเสร็จแยกต่างหาก (หากอยู่ในโหมดแก้ไข
						ที่อยู่ใบเสร็จเดิมจะถูกยกเลิกเมื่อบันทึก)
					</AppFieldDescription>
				)}
			</AppFieldSet>
		</div>
	);
}
