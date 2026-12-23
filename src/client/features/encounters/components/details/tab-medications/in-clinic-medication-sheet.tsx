import { Loader2, Package, PackageCheck, Search, Syringe } from "lucide-react";
import type { PharmacyMedicationOption } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	formatBahtAmount,
	formatPharmacyQuantity,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useInClinicMedicationSheet } from "#/client/features/encounters/hooks/use-in-clinic-medication-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import {
	AppComboboxInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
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
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";

export function InClinicMedicationSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		latestWeightKg,
		inClinicProductOptions,
		filteredProductOptions,
		selectedProduct,
		productInputDisplay,
		setProductInputDisplay,
		setProductSearchQuery,
		selectProductOption,
		safetyEvaluation,
		isBillable,
		estimatedLineTotalLabel,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useInClinicMedicationSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<AppSheetTitle icon={Syringe}>
							บันทึกยาและเวชภัณฑ์ที่ใช้ในห้องตรวจ
						</AppSheetTitle>
						<GhostBadge className="text-xs tabular-nums">{petCode}</GhostBadge>
					</div>
					<AppSheetDescription className="tabular-nums">
						สัตว์เลี้ยง: {petName}
						{latestWeightKg !== null
							? ` · น้ำหนักตัวล่าสุด ${latestWeightKg.toFixed(2)} กิโลกรัม`
							: " · ยังไม่มีข้อมูลน้ำหนักตัวล่าสุด"}
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกรายการในห้องตรวจได้"
							description={submitError}
						/>
					) : null}

					<form
						id={formId}
						noValidate
						onChange={clearSubmitError}
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
						className="flex flex-col gap-6"
					>
						<AppFieldSet>
							<AppFieldLegend>
								<Package aria-hidden="true" />
								<span>เลือกยาหรือเวชภัณฑ์จากคลังสินค้า</span>
							</AppFieldLegend>

							<FieldContent className="flex flex-col gap-4">
								<form.Field name="productId">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										const errorId = "in-clinic-product-error";
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor="in-clinic-product-combobox">
													<span>ยา น้ำเกลือ หรือเวชภัณฑ์</span>
													<span className="font-bold text-destructive">*</span>
												</AppFieldLabel>

												<Combobox<PharmacyMedicationOption>
													items={inClinicProductOptions}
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
													isItemEqualToValue={(a, b) =>
														a.productId === b.productId
													}
												>
													<AppComboboxInput
														id="in-clinic-product-combobox"
														placeholder="พิมพ์ค้นหาชื่อยา ชื่อสามัญ หรือรหัสสินค้า..."
														showClear={productInputDisplay.length > 0}
														aria-invalid={isInvalid}
														aria-describedby={isInvalid ? errorId : undefined}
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
																ไม่พบยาหรือเวชภัณฑ์ที่ตรงกับคำค้นหา
															</ComboboxEmpty>
															<ComboboxCollection>
																{(item: PharmacyMedicationOption) => (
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
																				{item.categoryLabel} · คงเหลือพร้อมจ่าย{" "}
																				{formatPharmacyQuantity(
																					item.usableQtyOnHand,
																				)}{" "}
																				{item.baseUnit} ·{" "}
																				{formatBahtAmount(item.sellingPrice)}/
																				{item.baseUnit}
																			</span>
																		</div>
																	</ComboboxItem>
																)}
															</ComboboxCollection>
														</ComboboxList>
													</ComboboxContent>
												</Combobox>

												{selectedProduct ? (
													<div className="flex flex-wrap items-center gap-2">
														<GhostBadge className="tabular-nums">
															พร้อมจ่าย{" "}
															{formatPharmacyQuantity(
																selectedProduct.usableQtyOnHand,
															)}{" "}
															{selectedProduct.baseUnit}
														</GhostBadge>
														<GhostBadge>
															{selectedProduct.storageLabel}
														</GhostBadge>
													</div>
												) : (
													<AppFieldDescription className="leading-relaxed">
														สำหรับการฉีดวัคซีนหรือป้องกันโรคตามโปรแกรม
														แนะนำให้บันทึกผ่านแท็บที่สองเพื่อให้เชื่อมสมุดวัคซีนครบถ้วน
													</AppFieldDescription>
												)}

												{firstError ? (
													<AppFieldError id={errorId}>
														{firstError}
													</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>

								{safetyEvaluation.clinicalAlerts.map((warning) => (
									<AppAlert
										key={warning.key}
										alertType={warning.tone}
										title={warning.title}
										description={warning.detail}
									/>
								))}

								{safetyEvaluation.stockWarnings.map((warning) => (
									<AppAlert
										key={warning.key}
										alertType="warning"
										title={warning.title}
										description={warning.detail}
									/>
								))}
							</FieldContent>
						</AppFieldSet>

						<AppFieldSet>
							<AppFieldLegend>
								<Syringe aria-hidden="true" />
								<span>ปริมาณที่ใช้จริงและการคิดเงิน</span>
							</AppFieldLegend>

							<FieldContent className="flex flex-col gap-4">
								<form.Field name="qtyUsed">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										const errorId = `${field.name}-error`;
										return (
											<Field
												data-invalid={isInvalid}
												className="w-full max-w-64"
											>
												<AppFieldLabel htmlFor={field.name}>
													<span>ปริมาณที่ใช้จริง</span>
													<span className="font-bold text-destructive">*</span>
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="decimal"
														placeholder="0.5"
														value={field.state.value}
														disabled={isSubmitting}
														aria-invalid={isInvalid}
														aria-describedby={isInvalid ? errorId : undefined}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) =>
															field.handleChange(event.target.value)
														}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>
															{selectedProduct?.baseUnit ?? "หน่วย"}
														</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												<AppFieldDescription className="leading-relaxed">
													รองรับค่าทศนิยม เช่น 0.45 มล. หรือ 0.5 เม็ด
												</AppFieldDescription>
												{firstError ? (
													<AppFieldError id={errorId}>
														{firstError}
													</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>

								<form.Field name="isBillable">
									{(field) => (
										<div className="flex items-start justify-between gap-4 rounded-xl bg-muted p-4">
											<div className="flex flex-col gap-1">
												<AppFieldLabel htmlFor="in-clinic-billable-switch">
													คิดเงินเพิ่มตามปริมาณที่ใช้จริง
												</AppFieldLabel>
												<AppFieldDescription className="leading-relaxed">
													ยาฉีดและสารน้ำตั้งต้นให้คิดเงินเพิ่ม
													ส่วนวัสดุสิ้นเปลืองตั้งต้นให้รวมอยู่ในค่าหัตถการแล้ว
												</AppFieldDescription>
											</div>
											<Switch
												id="in-clinic-billable-switch"
												checked={field.state.value}
												disabled={isSubmitting}
												onCheckedChange={(checked) =>
													field.handleChange(checked)
												}
											/>
										</div>
									)}
								</form.Field>

								<form.AppField name="notes">
									{(field) => (
										<field.TextareaField
											label="หมายเหตุการใช้ยาหรือเวชภัณฑ์"
											rows={2}
											disabled={isSubmitting}
											placeholder="เช่น เส้นทางที่ฉีด ตำแหน่งที่ให้ หรือคำแนะนำสำหรับห้องยา"
											className="leading-relaxed"
										/>
									)}
								</form.AppField>

								{selectedProduct && estimatedLineTotalLabel ? (
									<Item variant="muted" className="gap-3 p-4">
										<ItemMedia
											variant="icon"
											className="size-9 rounded-xl bg-primary/10 text-primary"
										>
											<PackageCheck aria-hidden="true" />
										</ItemMedia>
										<ItemContent className="gap-1">
											<ItemTitle className="text-sm font-medium">
												ประมาณการก่อนเชื่อมตัดสต็อกเมื่อระบบห้องยาเปิดใช้งาน
											</ItemTitle>
											<ItemDescription className="line-clamp-none text-sm leading-relaxed tabular-nums">
												{selectedProduct.productName} ·{" "}
												{isBillable
													? `คิดเงินประมาณ ${estimatedLineTotalLabel}`
													: "ไม่คิดเงินแยก (รวมในค่าบริการหัตถการแล้ว)"}
											</ItemDescription>
										</ItemContent>
									</Item>
								) : null}
							</FieldContent>
						</AppFieldSet>
					</form>
				</div>

				<AppSheetFooter className="flex flex-col-reverse gap-2 bg-card p-4 shadow-sm sm:flex-row sm:justify-between md:p-6">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isSubmitting}
						onClick={() => onOpenChange(false)}
					>
						ยกเลิก
					</Button>
					<Button type="submit" form={formId} size="sm" disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
								<span>กำลังบันทึก...</span>
							</>
						) : (
							<span>บันทึกรายการใช้ในห้องตรวจ</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
