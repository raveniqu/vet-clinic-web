import { cn } from "cn";
import { Copy, Home, MapPinIcon, Receipt } from "lucide-react";
import { useOwnerAddressForm } from "#/client/features/owners/hooks/use-owner-address-form";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";
import { AppThaiAddressFields } from "#/client/shared/components/app-thai-address-fields";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function OwnerStepAddress() {
	const {
		hasBillingAddress,
		defaultAddressType,
		residentialController,
		billingController,
		handleHasBillingAddressChange,
		handleCopyResidentialToBilling,
		handleDefaultAddressTypeChange,
	} = useOwnerAddressForm();
	const isMobile = useIsMobile();

	return (
		<div className="flex flex-col gap-8">
			<AppFieldSet>
				<AppFieldLegend>
					<Home aria-hidden="true" />
					<span>ที่อยู่ปัจจุบัน</span>
				</AppFieldLegend>
				<AppThaiAddressFields
					idPrefix="residential"
					controller={residentialController}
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
						หากไม่เปิดใช้งาน ระบบจะกำหนดให้ที่อยู่ปัจจุบันเป็นที่อยู่หลัก (isDefault)
						และหากอยู่ในโหมดแก้ไข ที่อยู่ใบเสร็จเดิม (ถ้ามี) จะถูกยกเลิกเมื่อบันทึก
					</AppFieldDescription>
				)}
			</AppFieldSet>
		</div>
	);
}
