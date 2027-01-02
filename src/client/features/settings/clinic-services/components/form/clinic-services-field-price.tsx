import { HandCoins } from "lucide-react";
import { useClinicServicesFieldPrice } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-field-price";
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

export function ClinicServicesFieldPrice() {
	const {
		values,
		errors,
		isSubmitting,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
	} = useClinicServicesFieldPrice();

	return (
		<AppFieldSet>
			<AppFieldLegend className="flex items-center gap-2">
				<HandCoins className="size-4" />
				<span>ขั้นตอนที่ 3: ตั้งค่าราคามาตรฐาน</span>
			</AppFieldLegend>

			<div className="flex flex-col gap-4">
				<Field data-invalid={Boolean(errors.initialUnitPrice)}>
					<AppFieldLabel htmlFor="create-service-unit-price">
						<span>ราคามาตรฐานต่อหน่วย (บาท)</span>
						<span className="font-bold text-destructive" aria-hidden="true">
							*
						</span>
					</AppFieldLabel>
					<AppInputGroup>
						<InputGroupAddon align="inline-start">
							<InputGroupText>฿</InputGroupText>
						</InputGroupAddon>
						<AppInputGroupInput
							id="create-service-unit-price"
							inputMode="decimal"
							value={values.initialUnitPrice}
							onChange={handleUnitPriceChange}
							disabled={isSubmitting}
							aria-invalid={Boolean(errors.initialUnitPrice)}
							placeholder="0.00"
						/>
						<InputGroupAddon align="inline-end">
							<InputGroupText>บาท</InputGroupText>
						</InputGroupAddon>
					</AppInputGroup>
					<AppFieldDescription className="text-xs leading-relaxed">
						ใส่ 0 หากเป็นบริการให้คำปรึกษาฟรีหรือบริการแถม (รองรับทศนิยม 2 ตำแหน่ง)
					</AppFieldDescription>
					{errors.initialUnitPrice && (
						<AppFieldError>{errors.initialUnitPrice}</AppFieldError>
					)}
				</Field>

				<Field
					data-invalid={Boolean(errors.effectiveFromDate)}
					className="gap-2"
				>
					<AppFieldLabel htmlFor="create-service-price-from">
						วันที่เริ่มมีผล
					</AppFieldLabel>
					<AppDatePicker
						id="create-service-price-from"
						open={isFromPopoverOpen}
						onOpenChange={setIsFromPopoverOpen}
						valueLabel={formattedFromDateLabel || undefined}
						placeholder="เลือกวันที่เริ่มมีผล"
						selected={selectedFromDateObj}
						defaultMonth={selectedFromDateObj}
						onSelect={handleEffectiveFromSelect}
						disabled={isSubmitting}
						invalid={Boolean(errors.effectiveFromDate)}
					/>
					{errors.effectiveFromDate && (
						<AppFieldError>{errors.effectiveFromDate}</AppFieldError>
					)}
				</Field>

				<Field orientation="horizontal">
					<Checkbox
						id="create-service-has-effective-end"
						checked={values.hasEffectiveEnd}
						onCheckedChange={handleHasEffectiveEndChange}
						disabled={isSubmitting}
					/>
					<FieldContent className="gap-1">
						<FieldLabel
							htmlFor="create-service-has-effective-end"
							className="cursor-pointer text-sm leading-snug font-medium"
						>
							กำหนดวันที่สิ้นสุดราคา
						</FieldLabel>
						<AppFieldDescription className="text-xs leading-relaxed">
							เหมาะสำหรับราคาโปรโมชันหรืออัตราชั่วคราว
							(หากไม่เลือกจะใช้ต่อเนื่องจนกว่าจะปรับราคาใหม่)
						</AppFieldDescription>
					</FieldContent>
				</Field>

				{values.hasEffectiveEnd && (
					<Field
						data-invalid={Boolean(errors.effectiveToDate)}
						className="gap-2"
					>
						<AppFieldLabel htmlFor="create-service-price-to">
							วันที่สิ้นสุดราคา
						</AppFieldLabel>
						<AppDatePicker
							id="create-service-price-to"
							open={isToPopoverOpen}
							onOpenChange={setIsToPopoverOpen}
							valueLabel={formattedToDateLabel || undefined}
							placeholder="เลือกวันที่สิ้นสุดราคา"
							selected={selectedToDateObj}
							defaultMonth={selectedToDateObj ?? selectedFromDateObj}
							onSelect={handleEffectiveToSelect}
							disabled={isSubmitting}
							invalid={Boolean(errors.effectiveToDate)}
						/>
						{errors.effectiveToDate && (
							<AppFieldError>{errors.effectiveToDate}</AppFieldError>
						)}
					</Field>
				)}

				<Field
					data-invalid={Boolean(errors.initialPriceReason)}
					className="gap-2"
				>
					<AppFieldLabel htmlFor="create-service-price-reason">
						หมายเหตุ / เหตุผลในการตั้งราคา
					</AppFieldLabel>
					<AppTextarea
						id="create-service-price-reason"
						value={values.initialPriceReason}
						onChange={handlePriceReasonChange}
						maxLength={SERVICE_PRICE_REASON_MAX_LENGTH}
						rows={2}
						disabled={isSubmitting}
						aria-invalid={Boolean(errors.initialPriceReason)}
						placeholder="เช่น ราคามาตรฐานคลินิกปี 2569"
					/>
					{errors.initialPriceReason && (
						<AppFieldError>{errors.initialPriceReason}</AppFieldError>
					)}
				</Field>
			</div>
		</AppFieldSet>
	);
}
