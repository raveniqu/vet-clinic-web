import {
	FileText,
	Loader2,
	Pill,
	Plus,
	Scale,
	Search,
	Trash2,
} from "lucide-react";
import type { PharmacyMedicationOption } from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	formatBahtAmount,
	formatPharmacyQuantity,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { usePrescriptionOrderSheet } from "#/client/features/encounters/hooks/use-prescription-order-sheet";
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
	AppInput,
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
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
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
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function PrescriptionOrderSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		latestWeightKg,
		activeSafetyHighlights,
		items,
		prescriptionProductOptions,
		rowInputDisplays,
		getFilteredProductsForRow,
		findSelectedProductForRow,
		selectProductForRow,
		setRowSearchText,
		addItemRow,
		removeItemRow,
		applyFrequencyPreset,
		applyDurationPreset,
		safetyByLocalKey,
		frequencyPresets,
		durationPresets,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = usePrescriptionOrderSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<AppSheetTitle icon={Pill}>ออกใบสั่งยากลับบ้าน</AppSheetTitle>
						<GhostBadge className="text-xs tabular-nums">{petCode}</GhostBadge>
					</div>
					<AppSheetDescription>
						กำหนดรายการยา ขนาดยา และวิธีใช้สำหรับ {petName}{" "}
						โดยสั่งได้หลายรายการในใบสั่งยาเดียว พร้อมตรวจเช็กประวัติแพ้ยาและสต็อกอัตโนมัติ
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถออกใบสั่งยาได้"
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
								<Scale aria-hidden="true" />
								<span>ข้อมูลอ้างอิงขนาดยาและความปลอดภัย</span>
							</AppFieldLegend>

							<FieldContent className="flex flex-col gap-3">
								<p className="text-sm leading-relaxed text-foreground tabular-nums">
									{latestWeightKg !== null
										? `น้ำหนักตัวล่าสุดสำหรับอ้างอิงขนาดยา: ${latestWeightKg.toFixed(2)} กิโลกรัม`
										: "ยังไม่มีบันทึกน้ำหนักตัวล่าสุด — แนะนำชั่งน้ำหนักก่อนคำนวณขนาดยา"}
								</p>

								{activeSafetyHighlights.hasAnySafetyRisk ? (
									<AppAlert
										alertType="negative"
										title="สรุปข้อมูลความปลอดภัยที่ต้องระวังก่อนสั่งยา"
										description={[
											activeSafetyHighlights.confirmedAllergies.length > 0
												? `ประวัติแพ้: ${activeSafetyHighlights.confirmedAllergies.join(", ")}`
												: null,
											activeSafetyHighlights.activeConditionNames.length > 0
												? `โรคประจำตัว: ${activeSafetyHighlights.activeConditionNames.join(", ")}`
												: null,
											activeSafetyHighlights.alertTitles.length > 0
												? `คำเตือน: ${activeSafetyHighlights.alertTitles.join(", ")}`
												: null,
										]
											.filter(Boolean)
											.join(" · ")}
									/>
								) : (
									<AppFieldDescription className="leading-relaxed">
										ไม่พบประวัติแพ้ยา โรคประจำตัว หรือคำเตือนที่ต้องเฝ้าระวังเป็นพิเศษ
									</AppFieldDescription>
								)}
							</FieldContent>
						</AppFieldSet>

						<div className="flex flex-wrap items-center justify-between gap-2 px-1">
							<h3 className="text-sm font-semibold text-foreground tabular-nums">
								รายการยาในใบสั่งยา ({items.length} รายการ)
							</h3>
							<Button
								type="button"
								size="xs"
								variant="outline"
								disabled={isSubmitting || items.length >= 20}
								onClick={addItemRow}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มยาอีกตัว</span>
							</Button>
						</div>

						{items.map((row, index) => {
							const selectedProduct = findSelectedProductForRow(row);
							const filteredOptions = getFilteredProductsForRow(row.localKey);
							const rowInputDisplay =
								rowInputDisplays[row.localKey] ??
								selectedProduct?.productName ??
								"";
							const rowSafety = safetyByLocalKey.get(row.localKey);

							return (
								<AppFieldSet key={row.localKey}>
									<AppFieldLegend className="w-full">
										<span className="flex flex-1 items-center gap-2">
											<Pill aria-hidden="true" />
											<span className="tabular-nums">
												รายการยาที่ {index + 1}
											</span>
										</span>
										{items.length > 1 ? (
											<Button
												type="button"
												size="xs"
												variant="ghost"
												disabled={isSubmitting}
												onClick={() => removeItemRow(index)}
												className="shrink-0"
											>
												<Trash2 data-icon="inline-start" aria-hidden="true" />
												<span>ลบรายการ</span>
											</Button>
										) : null}
									</AppFieldLegend>

									<FieldContent className="flex flex-col gap-4">
										<form.Field name={`items[${index}].productId`}>
											{(field) => {
												const firstError = extractFormErrorMessage(
													field.state.meta.errors[0],
												);
												const isInvalid = Boolean(firstError);
												const comboboxId = `rx-product-combobox-${row.localKey}`;
												const errorId = `rx-product-error-${row.localKey}`;
												return (
													<Field data-invalid={isInvalid}>
														<AppFieldLabel htmlFor={comboboxId}>
															<span>เลือกตัวยา</span>
															<span className="font-bold text-destructive">
																*
															</span>
														</AppFieldLabel>

														<Combobox<PharmacyMedicationOption>
															items={prescriptionProductOptions}
															filteredItems={filteredOptions}
															filter={null}
															value={selectedProduct}
															inputValue={rowInputDisplay}
															disabled={isSubmitting}
															onInputValueChange={(nextValue, details) => {
																if (details.reason === "input-clear") {
																	details.cancel();
																	return;
																}
																if (details.reason === "clear-press") {
																	selectProductForRow(
																		index,
																		row.localKey,
																		null,
																	);
																	return;
																}
																if (details.reason === "input-change") {
																	setRowSearchText(
																		row.localKey,
																		nextValue,
																		nextValue,
																	);
																}
															}}
															onValueChange={(selected, details) => {
																if (!selected) {
																	if (details.reason === "clear-press") {
																		selectProductForRow(
																			index,
																			row.localKey,
																			null,
																		);
																	}
																	return;
																}
																selectProductForRow(
																	index,
																	row.localKey,
																	selected,
																);
															}}
															itemToStringLabel={(item) => item.productName}
															isItemEqualToValue={(a, b) =>
																a.productId === b.productId
															}
														>
															<AppComboboxInput
																id={comboboxId}
																placeholder="พิมพ์ค้นหาชื่อยา หรือชื่อสามัญ..."
																showClear={rowInputDisplay.length > 0}
																aria-invalid={isInvalid}
																aria-describedby={
																	isInvalid ? errorId : undefined
																}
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
																		ไม่พบรายการยาที่ตรงกับคำค้นหา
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
																						พร้อมจ่าย{" "}
																						{formatPharmacyQuantity(
																							item.usableQtyOnHand,
																						)}{" "}
																						{item.baseUnit} ·{" "}
																						{formatBahtAmount(
																							item.sellingPrice,
																						)}
																						/{item.baseUnit}
																					</span>
																				</div>
																			</ComboboxItem>
																		)}
																	</ComboboxCollection>
																</ComboboxList>
															</ComboboxContent>
														</Combobox>

														{selectedProduct ? (
															<AppFieldDescription className="tabular-nums">
																คงเหลือพร้อมจ่ายในคลัง:{" "}
																{formatPharmacyQuantity(
																	selectedProduct.usableQtyOnHand,
																)}{" "}
																{selectedProduct.baseUnit} · ราคาต่อหน่วย{" "}
																{formatBahtAmount(selectedProduct.sellingPrice)}
															</AppFieldDescription>
														) : null}

														{firstError ? (
															<AppFieldError id={errorId}>
																{firstError}
															</AppFieldError>
														) : null}
													</Field>
												);
											}}
										</form.Field>

										{rowSafety?.clinicalAlerts.map((warning) => (
											<AppAlert
												key={warning.key}
												alertType={warning.tone}
												title={warning.title}
												description={warning.detail}
											/>
										))}

										{rowSafety?.stockWarnings.map((warning) => (
											<AppAlert
												key={warning.key}
												alertType="warning"
												title={warning.title}
												description={warning.detail}
											/>
										))}

										<div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
											<form.Field name={`items[${index}].orderedQty`}>
												{(field) => {
													const firstError = extractFormErrorMessage(
														field.state.meta.errors[0],
													);
													const isInvalid = Boolean(firstError);
													const qtyId = `rx-qty-${row.localKey}`;
													const errorId = `rx-qty-error-${row.localKey}`;
													return (
														<Field data-invalid={isInvalid}>
															<AppFieldLabel htmlFor={qtyId}>
																<span>จำนวนสั่งจ่าย</span>
																<span className="font-bold text-destructive">
																	*
																</span>
															</AppFieldLabel>
															<AppInputGroup>
																<AppInputGroupInput
																	id={qtyId}
																	name={qtyId}
																	inputMode="decimal"
																	placeholder="1"
																	value={field.state.value}
																	disabled={isSubmitting}
																	aria-invalid={isInvalid}
																	aria-describedby={
																		isInvalid ? errorId : undefined
																	}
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
															{firstError ? (
																<AppFieldError id={errorId}>
																	{firstError}
																</AppFieldError>
															) : null}
														</Field>
													);
												}}
											</form.Field>

											<form.Field name={`items[${index}].durationDays`}>
												{(field) => {
													const firstError = extractFormErrorMessage(
														field.state.meta.errors[0],
													);
													const isInvalid = Boolean(firstError);
													const durationId = `rx-duration-${row.localKey}`;
													const errorId = `rx-duration-error-${row.localKey}`;
													return (
														<Field data-invalid={isInvalid}>
															<AppFieldLabel htmlFor={durationId}>
																ระยะเวลาให้ยาต่อเนื่อง
															</AppFieldLabel>
															<AppInputGroup>
																<AppInputGroupInput
																	id={durationId}
																	name={durationId}
																	inputMode="numeric"
																	placeholder="เช่น 5"
																	value={field.state.value}
																	disabled={isSubmitting}
																	aria-invalid={isInvalid}
																	aria-describedby={
																		isInvalid ? errorId : undefined
																	}
																	className="tabular-nums"
																	onBlur={field.handleBlur}
																	onChange={(event) =>
																		field.handleChange(event.target.value)
																	}
																/>
																<InputGroupAddon align="inline-end">
																	<InputGroupText>วัน</InputGroupText>
																</InputGroupAddon>
															</AppInputGroup>
															<ToggleGroup
																value={
																	field.state.value ? [field.state.value] : []
																}
																onValueChange={(nextValues) => {
																	const selected = nextValues[0];
																	if (selected) {
																		applyDurationPreset(index, selected);
																	}
																}}
																variant="outline"
																className="flex-wrap justify-start"
															>
																{durationPresets.map((days) => (
																	<AppToggleGroupItem
																		key={days}
																		value={days}
																		disabled={isSubmitting}
																		size="sm"
																	>
																		<span className="tabular-nums">
																			{days} วัน
																		</span>
																	</AppToggleGroupItem>
																))}
															</ToggleGroup>
															{firstError ? (
																<AppFieldError id={errorId}>
																	{firstError}
																</AppFieldError>
															) : null}
														</Field>
													);
												}}
											</form.Field>
										</div>

										<form.Field name={`items[${index}].dosageInstruction`}>
											{(field) => {
												const firstError = extractFormErrorMessage(
													field.state.meta.errors[0],
												);
												const isInvalid = Boolean(firstError);
												const dosageId = `rx-dosage-${row.localKey}`;
												const errorId = `rx-dosage-error-${row.localKey}`;
												return (
													<Field data-invalid={isInvalid}>
														<AppFieldLabel htmlFor={dosageId}>
															<span>ขนาดและวิธีใช้ยา (สำหรับพิมพ์ฉลากยา)</span>
															<span className="font-bold text-destructive">
																*
															</span>
														</AppFieldLabel>
														<AppInput
															id={dosageId}
															name={dosageId}
															value={field.state.value}
															disabled={isSubmitting}
															aria-invalid={isInvalid}
															aria-describedby={isInvalid ? errorId : undefined}
															placeholder="เช่น ป้อนครั้งละ 0.5 เม็ด หลังอาหารทันที"
															onBlur={field.handleBlur}
															onChange={(event) =>
																field.handleChange(event.target.value)
															}
														/>
														{firstError ? (
															<AppFieldError id={errorId}>
																{firstError}
															</AppFieldError>
														) : null}
													</Field>
												);
											}}
										</form.Field>

										<form.Field name={`items[${index}].frequency`}>
											{(field) => {
												const firstError = extractFormErrorMessage(
													field.state.meta.errors[0],
												);
												const isInvalid = Boolean(firstError);
												const freqId = `rx-frequency-${row.localKey}`;
												const errorId = `rx-frequency-error-${row.localKey}`;
												return (
													<Field data-invalid={isInvalid}>
														<AppFieldLabel htmlFor={freqId}>
															ความถี่ในการใช้ยา
														</AppFieldLabel>
														<AppInput
															id={freqId}
															name={freqId}
															value={field.state.value}
															disabled={isSubmitting}
															aria-invalid={isInvalid}
															aria-describedby={isInvalid ? errorId : undefined}
															placeholder="เช่น วันละ 2 ครั้ง เช้า-เย็น"
															onBlur={field.handleBlur}
															onChange={(event) =>
																field.handleChange(event.target.value)
															}
														/>
														<ToggleGroup
															value={
																field.state.value ? [field.state.value] : []
															}
															onValueChange={(nextValues) => {
																const selected = nextValues[0];
																if (selected) {
																	applyFrequencyPreset(index, selected);
																}
															}}
															variant="outline"
															className="flex-wrap justify-start"
														>
															{frequencyPresets.map((preset) => (
																<AppToggleGroupItem
																	key={preset}
																	value={preset}
																	disabled={isSubmitting}
																	size="sm"
																>
																	{preset}
																</AppToggleGroupItem>
															))}
														</ToggleGroup>
														{firstError ? (
															<AppFieldError id={errorId}>
																{firstError}
															</AppFieldError>
														) : null}
													</Field>
												);
											}}
										</form.Field>

										<form.Field name={`items[${index}].notes`}>
											{(field) => {
												const firstError = extractFormErrorMessage(
													field.state.meta.errors[0],
												);
												const isInvalid = Boolean(firstError);
												const itemNotesId = `rx-item-notes-${row.localKey}`;
												const errorId = `rx-item-notes-error-${row.localKey}`;
												return (
													<Field data-invalid={isInvalid}>
														<AppFieldLabel htmlFor={itemNotesId}>
															คำเตือนหรือหมายเหตุเฉพาะยาตัวนี้ (ถ้ามี)
														</AppFieldLabel>
														<AppInput
															id={itemNotesId}
															name={itemNotesId}
															value={field.state.value}
															disabled={isSubmitting}
															aria-invalid={isInvalid}
															aria-describedby={isInvalid ? errorId : undefined}
															placeholder="เช่น เขย่าขวดก่อนป้อน หรือเก็บในตู้เย็น"
															onBlur={field.handleBlur}
															onChange={(event) =>
																field.handleChange(event.target.value)
															}
														/>
														{firstError ? (
															<AppFieldError id={errorId}>
																{firstError}
															</AppFieldError>
														) : null}
													</Field>
												);
											}}
										</form.Field>
									</FieldContent>
								</AppFieldSet>
							);
						})}

						<AppFieldSet>
							<AppFieldLegend>
								<FileText aria-hidden="true" />
								<span>หมายเหตุภาพรวมสำหรับห้องยา</span>
							</AppFieldLegend>
							<FieldContent>
								<form.AppField name="notes">
									{(field) => (
										<field.TextareaField
											label="ข้อความถึงห้องจ่ายยาหรือเจ้าของสัตว์ (ถ้ามี)"
											rows={3}
											disabled={isSubmitting}
											placeholder="เช่น แนะนำให้ห้องยาอธิบายวิธีป้อนยาน้ำเพิ่มเติมแก่เจ้าของ"
											className="leading-relaxed"
										/>
									)}
								</form.AppField>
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
								<span>กำลังบันทึกใบสั่งยา...</span>
							</>
						) : (
							<span className="tabular-nums">
								ยืนยันออกใบสั่งยากลับบ้าน ({items.length} รายการ)
							</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
