import { Pill, Search, ShieldAlert, Syringe } from "lucide-react";
import { useVaccinationPlanFormContext } from "#/client/features/encounters/contexts/vaccination-plan-form.context";
import {
	formatPharmacyQuantity,
	formatPharmacyStorageConditionLabel,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { AppComboboxInput } from "#/client/shared/components/app-input-group";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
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
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import type { PetPreventiveCategoryDto } from "#/shared/schemas/pets/pet-enums.schema";
import type { PharmacyProductWithStockDto } from "#/shared/schemas/pharmacy/pharmacy-responses.schema";

function getPlanCategoryIcon(category: PetPreventiveCategoryDto) {
	if (category === "VACCINE") return Syringe;
	if (category === "DEWORMING") return Pill;
	return ShieldAlert;
}

export function VaccinationPlanDetailsFieldset() {
	const {
		form,
		categoryOptions,
		preventiveProductOptions,
		filteredProductOptions,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		selectedProduct,
		clearSubmitError,
		isSubmitting,
	} = useVaccinationPlanFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Syringe aria-hidden="true" />
				<span>รายการวัคซีนหรือโปรแกรมป้องกันโรค</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="category">
					{(field) => (
						<Field className="gap-2">
							<AppFieldLabel>หมวดหมู่โปรแกรมป้องกันโรค</AppFieldLabel>
							<ToggleGroup
								multiple={false}
								spacing={2}
								value={[field.state.value]}
								onValueChange={(nextValues) => {
									const matched = categoryOptions.find(
										(option) => option.value === nextValues[0],
									);
									if (matched) {
										clearSubmitError();
										field.handleChange(matched.value);
									}
								}}
								variant="outline"
								className="w-full flex-wrap justify-start"
							>
								{categoryOptions.map((option) => {
									const Icon = getPlanCategoryIcon(option.value);
									return (
										<AppToggleGroupItem
											key={option.value}
											value={option.value}
											disabled={isSubmitting}
										>
											<Icon aria-hidden="true" />
											<span>{option.label}</span>
										</AppToggleGroupItem>
									);
								})}
							</ToggleGroup>
						</Field>
					)}
				</form.Field>

				<form.Field name="productId">
					{(field) => {
						const firstError = extractFormErrorMessage(
							field.state.meta.errors[0],
						);
						const isInvalid = Boolean(firstError);
						const errorId = "vaccination-plan-product-error";
						const descriptionId = "vaccination-plan-product-description";

						return (
							<Field data-invalid={isInvalid} className="gap-2">
								<AppFieldLabel htmlFor="vaccination-plan-product-combobox">
									สินค้าแนะนำจากคลังยาและวัคซีน (ไม่บังคับ)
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
										id="vaccination-plan-product-combobox"
										placeholder="พิมพ์ค้นหาสินค้าแนะนำจากคลังยา (หากยังไม่ระบุ ให้เว้นว่าง)"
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
												ไม่พบสินค้าแนะนำที่ตรงกับคำค้นหา
											</ComboboxEmpty>
											<ComboboxCollection>
												{(item: PharmacyProductWithStockDto) => (
													<ComboboxItem
														key={item.productId}
														value={item}
														className="gap-2 py-2"
													>
														<div className="flex min-w-0 flex-1 flex-col gap-1">
															<div className="flex flex-wrap items-center gap-2">
																<span className="text-sm font-medium text-foreground">
																	{item.productName}
																</span>
																<GhostBadge className="text-xs tabular-nums">
																	พร้อมใช้{" "}
																	{formatPharmacyQuantity(item.usableQtyOnHand)}{" "}
																	{item.baseUnit}
																</GhostBadge>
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
											{formatPharmacyQuantity(selectedProduct.usableQtyOnHand)}{" "}
											{selectedProduct.baseUnit}
										</GhostBadge>
										<GhostBadge>
											{formatPharmacyStorageConditionLabel(
												selectedProduct.storageCondition,
											)}
										</GhostBadge>
									</div>
								) : (
									<AppFieldDescription id={descriptionId}>
										เมื่อผูกสินค้าไว้ ระบบจะแนะนำล็อตที่ใกล้หมดอายุที่สุดให้ทันทีเมื่อกดฉีดตามแผน
									</AppFieldDescription>
								)}

								{firstError ? (
									<AppFieldError id={errorId}>{firstError}</AppFieldError>
								) : null}
							</Field>
						);
					}}
				</form.Field>

				<form.AppField name="itemName">
					{(field) => (
						<field.TextField
							label="ชื่อวัคซีนหรือโปรแกรมที่วางแผน"
							required
							disabled={isSubmitting}
							placeholder="เช่น วัคซีนรวมสุนัข 5 โรค, วัคซีนพิษสุนัขบ้า"
						/>
					)}
				</form.AppField>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="doseSequence">
						{(field) => (
							<field.TextField
								label="ลำดับเข็มหรือรอบ (ถ้ามี)"
								disabled={isSubmitting}
								placeholder="เช่น เข็มที่ 2, กระตุ้นประจำปี"
							/>
						)}
					</form.AppField>

					<form.AppField name="plannedDueDate">
						{(field) => (
							<field.DateField
								label="วันครบกำหนดฉีด"
								required
								disabled={isSubmitting}
							/>
						)}
					</form.AppField>
				</div>

				<form.AppField name="targetDiseases">
					{(field) => (
						<field.TextField
							label="กลุ่มโรคเป้าหมายที่ป้องกัน"
							required
							disabled={isSubmitting}
							placeholder="เช่น ไข้หัดสุนัข ลำไส้อักเสบ ตับอักเสบ ฉี่หนู"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
