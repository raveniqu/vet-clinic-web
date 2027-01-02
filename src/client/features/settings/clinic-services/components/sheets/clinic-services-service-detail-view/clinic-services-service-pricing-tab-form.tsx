import { HandCoins } from "lucide-react";
import { formatThbCurrency } from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import { formatPriceEffectiveRange } from "#/client/features/settings/clinic-services/helpers/clinic-services-price.helper";
import { useClinicServicesServicePricingForm } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-pricing-form";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppDatePicker } from "#/client/shared/components/app-date-picker";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import { SERVICE_PRICE_REASON_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";

export function ClinicServicesServicePricingTabForm() {
	const {
		formId,
		hasPriceHistory,
		values,
		errors,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		overlapPreview,
		submitErrorMessage,
		isCreatePending,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
		handleSubmitNewPrice,
	} = useClinicServicesServicePricingForm();

	return (
		<form
			id={formId}
			onSubmit={handleSubmitNewPrice}
			className="flex flex-col gap-4"
		>
			<AppFieldSet className="gap-4">
				<AppFieldLegend className="flex items-center gap-2">
					<HandCoins className="size-4" aria-hidden="true" />
					<span>{hasPriceHistory ? "ปรับราคาใหม่" : "กำหนดราคาบริการ"}</span>
				</AppFieldLegend>

				<p className="text-xs leading-relaxed text-muted-foreground">
					{hasPriceHistory
						? "การปรับราคาจะเพิ่มรายการใหม่พร้อมช่วงวันที่มีผล โดยคงประวัติราคาเดิมไว้ครบถ้วน"
						: "กำหนดราคามาตรฐานเริ่มต้นและช่วงวันที่มีผลสำหรับบริการนี้"}
				</p>

				<Field data-invalid={Boolean(errors.unitPrice)} className="gap-2">
					<AppFieldLabel htmlFor="revision-unit-price">
						<span>
							{hasPriceHistory
								? "ราคาใหม่ต่อหน่วย (บาท)"
								: "ราคามาตรฐานต่อหน่วย (บาท)"}
						</span>
						<span className="text-destructive" aria-hidden="true">
							*
						</span>
					</AppFieldLabel>
					<AppInputGroup>
						<InputGroupAddon align="inline-start">
							<InputGroupText>฿</InputGroupText>
						</InputGroupAddon>
						<AppInputGroupInput
							id="revision-unit-price"
							inputMode="decimal"
							value={values.unitPrice}
							onChange={handleUnitPriceChange}
							disabled={isCreatePending}
							aria-invalid={Boolean(errors.unitPrice)}
							placeholder="0.00"
						/>
						<InputGroupAddon align="inline-end">
							<InputGroupText>บาท</InputGroupText>
						</InputGroupAddon>
					</AppInputGroup>
					{errors.unitPrice && (
						<AppFieldError>{errors.unitPrice}</AppFieldError>
					)}
				</Field>

				<Field
					data-invalid={Boolean(errors.effectiveFromDate)}
					className="gap-2"
				>
					<AppFieldLabel htmlFor="revision-effective-from">
						วันที่เริ่มมีผล
					</AppFieldLabel>
					<AppDatePicker
						id="revision-effective-from"
						open={isFromPopoverOpen}
						onOpenChange={setIsFromPopoverOpen}
						valueLabel={formattedFromDateLabel || undefined}
						placeholder="เลือกวันที่เริ่มมีผล"
						selected={selectedFromDateObj}
						defaultMonth={selectedFromDateObj}
						onSelect={handleEffectiveFromSelect}
						disabled={isCreatePending}
						invalid={Boolean(errors.effectiveFromDate)}
					/>
					{errors.effectiveFromDate && (
						<AppFieldError>{errors.effectiveFromDate}</AppFieldError>
					)}
				</Field>

				<Field orientation="horizontal">
					<Checkbox
						id="revision-has-effective-end"
						checked={values.hasEffectiveEnd}
						onCheckedChange={handleHasEffectiveEndChange}
						disabled={isCreatePending}
					/>
					<FieldContent className="gap-1">
						<FieldLabel
							htmlFor="revision-has-effective-end"
							className="cursor-pointer text-sm leading-snug font-medium"
						>
							กำหนดวันที่สิ้นสุดราคา
						</FieldLabel>
						<AppFieldDescription className="text-xs leading-relaxed">
							ใช้สำหรับราคาพิเศษหรือกำหนดช่วงเวลาที่แน่นอน
						</AppFieldDescription>
					</FieldContent>
				</Field>

				{values.hasEffectiveEnd && (
					<Field
						data-invalid={Boolean(errors.effectiveToDate)}
						className="gap-2"
					>
						<AppFieldLabel htmlFor="revision-effective-to">
							วันที่สิ้นสุดราคา
						</AppFieldLabel>
						<AppDatePicker
							id="revision-effective-to"
							open={isToPopoverOpen}
							onOpenChange={setIsToPopoverOpen}
							valueLabel={formattedToDateLabel || undefined}
							placeholder="เลือกวันที่สิ้นสุดราคา"
							selected={selectedToDateObj}
							defaultMonth={selectedToDateObj ?? selectedFromDateObj}
							onSelect={handleEffectiveToSelect}
							disabled={isCreatePending}
							invalid={Boolean(errors.effectiveToDate)}
						/>
						{errors.effectiveToDate && (
							<AppFieldError>{errors.effectiveToDate}</AppFieldError>
						)}
					</Field>
				)}

				<Field data-invalid={Boolean(errors.priceReason)} className="gap-2">
					<AppFieldLabel htmlFor="revision-price-reason">
						{hasPriceHistory
							? "เหตุผลในการปรับราคา"
							: "หมายเหตุ / เหตุผลในการตั้งราคา"}
					</AppFieldLabel>
					<AppTextarea
						id="revision-price-reason"
						value={values.priceReason}
						onChange={handlePriceReasonChange}
						maxLength={SERVICE_PRICE_REASON_MAX_LENGTH}
						rows={2}
						disabled={isCreatePending}
						aria-invalid={Boolean(errors.priceReason)}
						placeholder={
							hasPriceHistory
								? "เช่น ปรับราคาตามต้นทุนเวชภัณฑ์ปี 2569"
								: "เช่น ราคามาตรฐานคลินิก"
						}
					/>
					{errors.priceReason && (
						<AppFieldError>{errors.priceReason}</AppFieldError>
					)}
				</Field>
			</AppFieldSet>

			{overlapPreview.kind === "auto-close" && (
				<AppAlert
					alertType="warning"
					title="จะปิดช่วงราคาเดิมอัตโนมัติเมื่อบันทึก"
					description={`ราคาเดิม (${formatThbCurrency(overlapPreview.replacedPrice.unitPrice)}) จะถูกปิดช่วงการใช้งานเดิมอัตโนมัติก่อนวันที่ราคาใหม่เริ่มมีผล`}
				/>
			)}

			{overlapPreview.kind === "conflict" && (
				<AppAlert
					alertType="negative"
					title="ช่วงวันที่ซ้อนทับกับราคาที่มีอยู่ล่วงหน้า"
					description={`ซ้อนทับกับราคา ${formatThbCurrency(overlapPreview.conflictingPrice.unitPrice)} (${formatPriceEffectiveRange(overlapPreview.conflictingPrice)}) กรุณาเลือกวันเริ่มมีผลหลังวันที่ดังกล่าว หรือบันทึกเป็นฉบับร่างไว้ก่อน`}
				/>
			)}

			{submitErrorMessage && (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถบันทึกราคาใหม่ได้"
					description={submitErrorMessage}
				/>
			)}
		</form>
	);
}
