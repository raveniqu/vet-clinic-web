import { cn } from "cn";
import { FilePenLine, Package, PackageCheck, Search } from "lucide-react";
import { useVaccinationRecordFormContext } from "#/client/features/encounters/contexts/vaccination-record-form.context";
import {
	formatPharmacyQuantity,
	formatPharmacyStorageConditionLabel,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { VACCINATION_ENTRY_MODE_DESCRIPTION_MAP } from "#/client/features/encounters/models/encounters-safety-forms.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	NegativeBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import {
	AppComboboxInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { formatShortThaiDate } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxItem,
	ComboboxList,
} from "#/client/shared/shadcn/components/ui/combobox";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import type { PharmacyProductWithStockDto } from "#/shared/schemas/pharmacy/pharmacy-responses.schema";

export function VaccinationRecordInventoryFieldset() {
	const {
		form,
		activeSource,
		activeEntryMode,
		entryModeOptions,
		preventiveProductOptions,
		filteredProductOptions,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		selectedProduct,
		selectedLot,
		hasUsableLotForSelectedProduct,
		lotSelectOptions,
		parsedQtyDispensed,
		qtyExceedsStock,
		projectedRemainingQty,
		doseVolumePresets,
		handleLotChange,
		switchEntryMode,
		clearSubmitError,
		isSubmitting,
	} = useVaccinationRecordFormContext();

	if (activeSource !== "IN_CLINIC") {
		return null;
	}

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Package aria-hidden="true" />
				<span>ตัดสต็อกและติดตามล็อตจากคลังยา</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="entryMode">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>วิธีการระบุสินค้าและล็อตยา</AppFieldLabel>
							<RadioGroup
								value={field.state.value}
								onValueChange={(nextValue) => {
									const matched = entryModeOptions.find(
										(option) => option.value === nextValue,
									);
									if (matched) {
										switchEntryMode(matched.value);
									}
								}}
								className="grid grid-cols-1 gap-3 sm:grid-cols-2"
							>
								{entryModeOptions.map((option) => {
									const optionId = `vaccine-entry-mode-${option.value}`;
									const isSelected = field.state.value === option.value;
									const Icon =
										option.value === "inventory" ? PackageCheck : FilePenLine;

									return (
										<AppFieldLabel
											key={option.value}
											htmlFor={optionId}
											className="h-full cursor-pointer"
										>
											<Field
												orientation="horizontal"
												data-disabled={isSubmitting}
												className="w-full items-start justify-between gap-2"
											>
												<div className="flex min-w-0 items-start gap-3">
													<div
														className={cn(
															"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
															isSelected
																? "bg-primary text-primary-foreground"
																: "bg-muted text-muted-foreground",
														)}
													>
														<Icon className="size-4" aria-hidden="true" />
													</div>
													<FieldContent className="gap-1">
														<AppFieldTitle>{option.label}</AppFieldTitle>
														<AppFieldDescription>
															{
																VACCINATION_ENTRY_MODE_DESCRIPTION_MAP[
																	option.value
																]
															}
														</AppFieldDescription>
													</FieldContent>
												</div>
												<RadioGroupItem
													value={option.value}
													id={optionId}
													disabled={isSubmitting}
												/>
											</Field>
										</AppFieldLabel>
									);
								})}
							</RadioGroup>
						</Field>
					)}
				</form.Field>

				{activeEntryMode === "inventory" ? (
					<>
						<form.Field name="productId">
							{(field) => {
								const firstError = extractFormErrorMessage(
									field.state.meta.errors[0],
								);
								const isInvalid = Boolean(firstError);
								const errorId = "vaccination-product-error";
								const descriptionId = "vaccination-product-description";

								return (
									<Field data-invalid={isInvalid} className="gap-2">
										<AppFieldLabel htmlFor="vaccination-product-combobox">
											<span>สินค้าในคลังยาและวัคซีน</span>
											<span className="font-bold text-destructive">*</span>
										</AppFieldLabel>

										<Combobox<PharmacyProductWithStockDto>
											items={preventiveProductOptions}
											filteredItems={filteredProductOptions}
											filter={null}
											value={selectedProduct}
											inputValue={productInputDisplay}
											disabled={isSubmitting}
											onInputValueChange={(nextValue, details) => {
												if (details.reason === "input-clear") {
													details.cancel();
													return;
												}
												if (details.reason === "clear-press") {
													selectProductOption(null);
													return;
												}
												if (details.reason === "input-change") {
													setProductInputDisplay(nextValue);
													setProductSearchQuery(nextValue);
												}
											}}
											onValueChange={(selected, details) => {
												if (!selected) {
													if (details.reason === "clear-press") {
														selectProductOption(null);
													}
													return;
												}
												selectProductOption(selected);
											}}
											itemToStringLabel={(item) => item.productName}
											isItemEqualToValue={(a, b) => a.productId === b.productId}
										>
											<AppComboboxInput
												id="vaccination-product-combobox"
												placeholder="พิมพ์ค้นหาชื่อวัคซีน ชื่อสามัญ ผู้ผลิต หรือรหัสสินค้า..."
												showClear={productInputDisplay.length > 0}
												aria-invalid={isInvalid}
												aria-describedby={isInvalid ? errorId : descriptionId}
												onBlur={field.handleBlur}
											>
												<InputGroupAddon align="inline-start">
													<Search
														className="size-4 text-muted-foreground"
														aria-hidden="true"
													/>
												</InputGroupAddon>
											</AppComboboxInput>

											<ComboboxContent className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md">
												<ComboboxList>
													<ComboboxEmpty className="px-4 py-4 text-center text-sm leading-relaxed text-muted-foreground">
														ไม่พบวัคซีนหรือยาป้องกันโรคที่ตรงกับคำค้นหา
													</ComboboxEmpty>
													<ComboboxCollection>
														{(item: PharmacyProductWithStockDto) => (
															<ComboboxItem
																key={item.productId}
																value={item}
																disabled={item.usableQtyOnHand <= 0}
																className="gap-2 py-2"
															>
																<div className="flex min-w-0 flex-1 flex-col gap-1">
																	<div className="flex flex-wrap items-center gap-2">
																		<span className="text-sm font-medium text-foreground">
																			{item.productName}
																		</span>
																		{item.usableQtyOnHand <= 0 ? (
																			<NegativeBadge className="text-xs">
																				หมดสต็อก
																			</NegativeBadge>
																		) : (
																			<GhostBadge className="text-xs tabular-nums">
																				พร้อมจ่าย{" "}
																				{formatPharmacyQuantity(
																					item.usableQtyOnHand,
																				)}{" "}
																				{item.baseUnit}
																			</GhostBadge>
																		)}
																	</div>
																	<span className="text-xs text-muted-foreground">
																		{item.manufacturerName ?? "ไม่ระบุผู้ผลิต"} ·{" "}
																		{formatPharmacyStorageConditionLabel(
																			item.storageCondition,
																		)}
																	</span>
																</div>
															</ComboboxItem>
														)}
													</ComboboxCollection>
												</ComboboxList>
											</ComboboxContent>
										</Combobox>

										{selectedProduct ? (
											<div
												id={descriptionId}
												className="flex flex-wrap items-center gap-2"
											>
												<GhostBadge className="tabular-nums">
													พร้อมใช้{" "}
													{formatPharmacyQuantity(
														selectedProduct.usableQtyOnHand,
													)}{" "}
													{selectedProduct.baseUnit}
												</GhostBadge>
												<GhostBadge>
													{formatPharmacyStorageConditionLabel(
														selectedProduct.storageCondition,
													)}
												</GhostBadge>
												{selectedProduct.manufacturerName ? (
													<GhostBadge>
														ผู้ผลิต: {selectedProduct.manufacturerName}
													</GhostBadge>
												) : null}
											</div>
										) : (
											<AppFieldDescription id={descriptionId}>
												ระบบเรียงตามหมวดหมู่และเลือกสลับล็อตที่หมดอายุก่อนให้อัตโนมัติ
											</AppFieldDescription>
										)}

										{firstError ? (
											<AppFieldError id={errorId}>{firstError}</AppFieldError>
										) : null}
									</Field>
								);
							}}
						</form.Field>

						{selectedProduct && !hasUsableLotForSelectedProduct ? (
							<AppAlert
								alertType="warning"
								title="ไม่มีล็อตพร้อมใช้งานสำหรับสินค้านี้ ณ วันที่ฉีด"
								description="ล็อตทั้งหมดอาจหมดอายุ หมดสต็อก หรือถูกกักกัน คุณสามารถสลับไปโหมดกรอกข้อมูลเองได้ทันที"
								actions={
									<Button
										type="button"
										size="sm"
										variant="outline"
										disabled={isSubmitting}
										onClick={() => switchEntryMode("manual")}
									>
										สลับไปกรอกข้อมูลเอง
									</Button>
								}
							/>
						) : null}

						{selectedProduct ? (
							<form.Field name="lotId">
								{(field) => {
									const firstError = extractFormErrorMessage(
										field.state.meta.errors[0],
									);
									const isInvalid = Boolean(firstError);
									const errorId = "vaccination-lot-error";
									const descriptionId = "vaccination-lot-description";

									return (
										<Field data-invalid={isInvalid} className="gap-2">
											<AppFieldLabel htmlFor="vaccination-lot-select">
												<span>ล็อตสินค้า (เรียงตามวันหมดอายุก่อน-หลัง)</span>
												<span className="font-bold text-destructive">*</span>
											</AppFieldLabel>
											<Select
												items={lotSelectOptions}
												value={field.state.value || null}
												disabled={isSubmitting || lotSelectOptions.length === 0}
												onValueChange={(nextValue) => {
													if (nextValue) {
														handleLotChange(nextValue);
													}
												}}
											>
												<AppSelectTrigger
													id="vaccination-lot-select"
													className="w-full"
													aria-invalid={isInvalid}
													aria-describedby={isInvalid ? errorId : descriptionId}
												>
													<SelectValue placeholder="เลือกล็อตที่ต้องการตัดสต็อก" />
												</AppSelectTrigger>
												<AppSelectContent alignItemWithTrigger={false}>
													<SelectGroup>
														{lotSelectOptions.map((option) => (
															<SelectItem
																key={option.value}
																value={option.value}
																disabled={option.disabled}
															>
																{option.label}
															</SelectItem>
														))}
													</SelectGroup>
												</AppSelectContent>
											</Select>
											<AppFieldDescription id={descriptionId}>
												ระบบล็อกล็อตที่หมดอายุ กักกันห้ามใช้
												หรือหมดสต็อกไว้เพื่อความปลอดภัยในการใช้งาน
											</AppFieldDescription>
											{firstError ? (
												<AppFieldError id={errorId}>{firstError}</AppFieldError>
											) : null}
										</Field>
									);
								}}
							</form.Field>
						) : null}

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<form.Field name="qtyDispensed">
								{(field) => {
									const firstError = extractFormErrorMessage(
										field.state.meta.errors[0],
									);
									const isInvalid = Boolean(firstError) || qtyExceedsStock;
									const errorId = "vaccination-qty-dispensed-error";
									const descriptionId = "vaccination-qty-dispensed-description";

									return (
										<Field data-invalid={isInvalid} className="gap-2">
											<AppFieldLabel htmlFor="vaccination-qty-dispensed">
												<span>จำนวนที่เบิกตัดสต็อก</span>
												<span className="font-bold text-destructive">*</span>
											</AppFieldLabel>
											<AppInputGroup className="w-full sm:max-w-xs">
												<AppInputGroupInput
													id="vaccination-qty-dispensed"
													type="number"
													step="any"
													min="0.001"
													value={field.state.value}
													disabled={isSubmitting || !selectedProduct}
													aria-invalid={isInvalid}
													aria-describedby={isInvalid ? errorId : descriptionId}
													className="tabular-nums"
													onBlur={field.handleBlur}
													onChange={(event) => {
														clearSubmitError();
														field.handleChange(event.target.value);
													}}
												/>
												<InputGroupAddon align="inline-end">
													<span>{selectedProduct?.baseUnit ?? "หน่วย"}</span>
												</InputGroupAddon>
											</AppInputGroup>
											{qtyExceedsStock && selectedLot ? (
												<AppFieldError id={errorId}>
													จำนวนที่เบิกเกินยอดคงเหลือในล็อตนี้ (คงเหลือ{" "}
													{formatPharmacyQuantity(selectedLot.qtyOnHand)}{" "}
													{selectedLot.baseUnit})
												</AppFieldError>
											) : firstError ? (
												<AppFieldError id={errorId}>{firstError}</AppFieldError>
											) : selectedLot ? (
												<AppFieldDescription
													id={descriptionId}
													className="tabular-nums"
												>
													คงเหลือในล็อตนี้{" "}
													{formatPharmacyQuantity(selectedLot.qtyOnHand)}{" "}
													{selectedLot.baseUnit}
												</AppFieldDescription>
											) : null}
										</Field>
									);
								}}
							</form.Field>

							<div className="flex flex-col gap-2">
								<form.AppField name="doseVolume">
									{(field) => (
										<field.TextField
											label="ขนาดหรือปริมาณที่ให้สัตว์เลี้ยง"
											disabled={isSubmitting}
											placeholder="เช่น 1.0 mL, 1 เม็ด"
										/>
									)}
								</form.AppField>

								<form.Field name="doseVolume">
									{(field) => (
										<div className="flex flex-wrap items-center gap-2">
											{doseVolumePresets.map((preset) => (
												<Button
													key={preset}
													type="button"
													size="xs"
													variant="ghost"
													disabled={isSubmitting}
													aria-pressed={field.state.value === preset}
													onClick={() => {
														clearSubmitError();
														field.handleChange(preset);
													}}
													className={cn(
														BUTTON_TRANSLUCENT_IDLE,
														"aria-pressed:bg-primary/15 aria-pressed:text-primary",
													)}
												>
													{preset}
												</Button>
											))}
										</div>
									)}
								</form.Field>
							</div>
						</div>

						{selectedProduct &&
						selectedLot &&
						parsedQtyDispensed !== null &&
						!qtyExceedsStock &&
						projectedRemainingQty !== null ? (
							<Item variant="muted" className="gap-3 p-4">
								<ItemMedia
									variant="icon"
									className="size-9 rounded-xl bg-primary/10 text-primary"
								>
									<PackageCheck aria-hidden="true" />
								</ItemMedia>
								<ItemContent className="gap-1">
									<ItemTitle className="text-sm font-medium">
										ยืนยันการตัดสต็อกใช้ในคลินิก (ไม่คิดเงินซ้ำจากคลัง)
									</ItemTitle>
									<ItemDescription className="line-clamp-none text-sm leading-relaxed tabular-nums">
										ระบบจะเบิก {formatPharmacyQuantity(parsedQtyDispensed)}{" "}
										{selectedProduct.baseUnit} จากล็อต {selectedLot.lotNumber}{" "}
										(คงเหลือหลังตัด {formatPharmacyQuantity(projectedRemainingQty)}{" "}
										{selectedProduct.baseUnit} · หมดอายุ{" "}
										{formatShortThaiDate(selectedLot.expiryDate)})
									</ItemDescription>
								</ItemContent>
							</Item>
						) : null}
					</>
				) : (
					<AppAlert
						alertType="info"
						title="กำลังใช้โหมดกรอกข้อมูลเองกรณีไม่มีในรายการ"
						description="เหมาะสำหรับวัคซีนหรือเวชภัณฑ์ที่ยังไม่ได้ลงทะเบียนในคลังยา โดยระบบจะบันทึกเลขล็อตและวันหมดอายุตามที่ระบุ"
					/>
				)}
			</FieldContent>
		</AppFieldSet>
	);
}
