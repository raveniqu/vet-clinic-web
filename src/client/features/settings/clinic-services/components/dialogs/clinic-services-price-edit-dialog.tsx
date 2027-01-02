import { Check, FileEdit, HandCoins, Loader2 } from "lucide-react";
import { formatThbCurrency } from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import { formatPriceEffectiveRange } from "#/client/features/settings/clinic-services/helpers/clinic-services-price.helper";
import { useClinicServicesPriceEditDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-price-edit-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppDatePicker } from "#/client/shared/components/app-date-picker";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Field,
	FieldContent,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import { SERVICE_PRICE_REASON_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";

export function ClinicServicesPriceEditDialog() {
	const {
		formId,
		isOpen,
		serviceName,
		unitPrice,
		hasEffectiveEnd,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		priceReason,
		overlapPreview,
		errorMessage,
		isPending,
		pendingTargetStatus,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
		handleOpenChange,
		handleClose,
		handleSubmit,
	} = useClinicServicesPriceEditDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader className="gap-2">
					<DialogTitle className="flex items-center gap-2 leading-snug">
						<HandCoins className="size-4 text-primary" aria-hidden="true" />
						<span>แก้ไขราคาฉบับร่าง</span>
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						{serviceName
							? `ปรับปรุงราคา ช่วงวันที่มีผล หรือเหตุผลของ “${serviceName}” ก่อนเปิดใช้งาน`
							: "ปรับปรุงราคา ช่วงวันที่มีผล หรือเหตุผลของรายการราคาฉบับร่างก่อนเปิดใช้งาน"}
					</DialogDescription>
				</DialogHeader>

				<form
					id={formId}
					onSubmit={handleSubmit}
					className="flex max-h-[68vh] flex-col gap-4 overflow-y-auto p-1"
				>
					<FieldGroup className="gap-4">
						<Field className="gap-2">
							<AppFieldLabel htmlFor="edit-draft-unit-price">
								<span>ราคาต่อหน่วย (บาท)</span>
								<span className="font-bold text-destructive" aria-hidden="true">
									*
								</span>
							</AppFieldLabel>
							<AppInputGroup>
								<InputGroupAddon align="inline-start">
									<InputGroupText>฿</InputGroupText>
								</InputGroupAddon>
								<AppInputGroupInput
									id="edit-draft-unit-price"
									inputMode="decimal"
									value={unitPrice}
									onChange={handleUnitPriceChange}
									disabled={isPending}
									placeholder="0.00"
								/>
								<InputGroupAddon align="inline-end">
									<InputGroupText>บาท</InputGroupText>
								</InputGroupAddon>
							</AppInputGroup>
						</Field>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="edit-draft-effective-from">
								วันที่เริ่มมีผล
							</AppFieldLabel>
							<AppDatePicker
								id="edit-draft-effective-from"
								open={isFromPopoverOpen}
								onOpenChange={setIsFromPopoverOpen}
								valueLabel={formattedFromDateLabel || undefined}
								placeholder="เลือกวันที่เริ่มมีผล"
								selected={selectedFromDateObj}
								defaultMonth={selectedFromDateObj}
								onSelect={handleEffectiveFromSelect}
								disabled={isPending}
							/>
						</Field>

						<Field orientation="horizontal">
							<Checkbox
								id="edit-draft-has-effective-end"
								checked={hasEffectiveEnd}
								onCheckedChange={handleHasEffectiveEndChange}
								disabled={isPending}
							/>
							<FieldContent className="gap-1">
								<FieldLabel
									htmlFor="edit-draft-has-effective-end"
									className="cursor-pointer text-sm leading-snug font-medium"
								>
									กำหนดวันที่สิ้นสุดราคา
								</FieldLabel>
								<AppFieldDescription className="text-xs leading-relaxed">
									ใช้สำหรับราคาพิเศษหรือกำหนดช่วงเวลาที่แน่นอน
								</AppFieldDescription>
							</FieldContent>
						</Field>

						{hasEffectiveEnd && (
							<Field className="gap-2">
								<AppFieldLabel htmlFor="edit-draft-effective-to">
									วันที่สิ้นสุดราคา
								</AppFieldLabel>
								<AppDatePicker
									id="edit-draft-effective-to"
									open={isToPopoverOpen}
									onOpenChange={setIsToPopoverOpen}
									valueLabel={formattedToDateLabel || undefined}
									placeholder="เลือกวันที่สิ้นสุดราคา"
									selected={selectedToDateObj}
									defaultMonth={selectedToDateObj ?? selectedFromDateObj}
									onSelect={handleEffectiveToSelect}
									disabled={isPending}
								/>
							</Field>
						)}

						<Field className="gap-2">
							<AppFieldLabel htmlFor="edit-draft-price-reason">
								หมายเหตุ / เหตุผลในการตั้งราคา
							</AppFieldLabel>
							<AppTextarea
								id="edit-draft-price-reason"
								value={priceReason}
								onChange={handlePriceReasonChange}
								maxLength={SERVICE_PRICE_REASON_MAX_LENGTH}
								rows={2}
								disabled={isPending}
								placeholder="เช่น ปรับราคาตามต้นทุนเวชภัณฑ์ปี 2569"
							/>
						</Field>
					</FieldGroup>

					{overlapPreview.kind === "auto-close" && (
						<AppAlert
							alertType="warning"
							title="จะปิดช่วงราคาเดิมอัตโนมัติหากเปิดใช้งาน"
							description={`ราคาเดิม (${formatThbCurrency(overlapPreview.replacedPrice.unitPrice)}) จะถูกปิดช่วงการใช้งานเดิมอัตโนมัติก่อนวันที่ราคานี้เริ่มมีผล`}
						/>
					)}

					{overlapPreview.kind === "conflict" && (
						<AppAlert
							alertType="negative"
							title="ช่วงวันที่ซ้อนทับกับราคาที่มีอยู่ล่วงหน้า"
							description={`ซ้อนทับกับราคา ${formatThbCurrency(overlapPreview.conflictingPrice.unitPrice)} (${formatPriceEffectiveRange(overlapPreview.conflictingPrice)}) กรุณาเลือกวันเริ่มมีผลหลังวันที่ดังกล่าว หรือบันทึกเป็นฉบับร่างไว้ก่อน`}
						/>
					)}

					{errorMessage && (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถแก้ไขราคาฉบับร่างได้"
							description={errorMessage}
						/>
					)}
				</form>

				<DialogFooter className="flex-row flex-wrap items-center justify-between gap-2 sm:justify-between">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isPending}
						onClick={handleClose}
					>
						ยกเลิก
					</Button>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="submit"
							form={formId}
							value="DRAFT"
							variant="ghost"
							size="sm"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isPending}
						>
							{isPending && pendingTargetStatus === "DRAFT" ? (
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
							) : (
								<FileEdit data-icon="inline-start" aria-hidden="true" />
							)}
							<span>บันทึกฉบับร่าง</span>
						</Button>
						<Button
							type="submit"
							form={formId}
							value="ACTIVE"
							size="sm"
							disabled={isPending}
						>
							{isPending && pendingTargetStatus === "ACTIVE" ? (
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
							) : (
								<Check data-icon="inline-start" aria-hidden="true" />
							)}
							<span>บันทึกและเปิดใช้งาน</span>
						</Button>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
