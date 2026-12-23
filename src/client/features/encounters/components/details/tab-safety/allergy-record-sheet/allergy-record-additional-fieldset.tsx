import { FileText, Search } from "lucide-react";
import { useAllergyRecordFormContext } from "#/client/features/encounters/contexts/allergy-record-form.context";
import type { AllergyLinkableProductOption } from "#/client/features/encounters/hooks/use-allergy-record-sheet";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppComboboxInput } from "#/client/shared/components/app-input-group";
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

export function AllergyRecordAdditionalFieldset() {
	const {
		form,
		showProductMatcher,
		activeAllergyType,
		linkableProductOptions,
		filteredProductOptions,
		selectedProduct,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		clearSubmitError,
		isSubmitting,
	} = useAllergyRecordFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<FileText aria-hidden="true" />
				<span>ข้อมูลเพิ่มเติม (ถ้ามี)</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				{showProductMatcher ? (
					<form.Field name="productId">
						{(field) => (
							<Field>
								<AppFieldLabel htmlFor="allergy-product-combobox">
									{activeAllergyType === "VACCINE"
										? "จับคู่วัคซีนในคลัง (ถ้ามี)"
										: "จับคู่รายการยาในคลัง (ถ้ามี)"}
								</AppFieldLabel>

								<Combobox<AllergyLinkableProductOption>
									items={linkableProductOptions}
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
											clearSubmitError();
											setProductInputDisplay(nextValue);
											setProductSearchQuery(nextValue);
										}
									}}
									onValueChange={(selected, details) => {
										clearSubmitError();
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
										id="allergy-product-combobox"
										placeholder={
											activeAllergyType === "VACCINE"
												? "พิมพ์ค้นหาชื่อวัคซีนในทะเบียนคลัง..."
												: "พิมพ์ค้นหาชื่อยา หรือชื่อสามัญในทะเบียนคลัง..."
										}
										showClear={productInputDisplay.length > 0}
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
												ไม่พบรายการสินค้าที่ตรงกับคำค้นหาในคลัง
											</ComboboxEmpty>
											<ComboboxCollection>
												{(item: AllergyLinkableProductOption) => (
													<ComboboxItem
														key={item.key}
														value={item}
														className="gap-2 py-2"
													>
														<div className="flex min-w-0 flex-1 flex-col gap-1">
															<span className="text-sm font-medium text-foreground">
																{item.productName}
															</span>
															<span className="text-xs text-muted-foreground tabular-nums">
																{item.categoryLabel} · {item.productCode}
																{item.genericName
																	? ` · ${item.genericName}`
																	: ""}
															</span>
														</div>
													</ComboboxItem>
												)}
											</ComboboxCollection>
										</ComboboxList>
									</ComboboxContent>
								</Combobox>

								<AppFieldDescription className="leading-relaxed">
									{selectedProduct
										? `เชื่อมรหัสสินค้า ${selectedProduct.productCode} แล้ว — ระบบจะแจ้งเตือนอัตโนมัติเมื่อเลือกสั่งจ่ายรายการนี้`
										: "เลือกเชื่อมรหัสสินค้าเพื่อให้ระบบแจ้งเตือนตรงรหัสเมื่อสั่งยาหรือฉีดวัคซีนในคลินิก"}
								</AppFieldDescription>
							</Field>
						)}
					</form.Field>
				) : null}

				<form.AppField name="relatedProductName">
					{(field) => (
						<field.TextField
							label="ชื่อผลิตภัณฑ์หรือกลุ่มยาที่เกี่ยวข้อง (ถ้ามี)"
							disabled={isSubmitting}
							placeholder="เช่น ยากลุ่ม Penicillin หรือชื่อการค้าเฉพาะ"
						/>
					)}
				</form.AppField>

				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label="หมายเหตุเพิ่มเติม (ถ้ามี)"
							rows={2}
							disabled={isSubmitting}
							placeholder="เช่น ยาทางเลือกที่เคยใช้ได้ผล หรือรายละเอียดการรักษา..."
							className="leading-relaxed"
						/>
					)}
				</form.AppField>
			</FieldContent>
		</AppFieldSet>
	);
}
