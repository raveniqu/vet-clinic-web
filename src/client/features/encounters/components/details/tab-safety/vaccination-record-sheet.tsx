import { Loader2, PackageCheck, Syringe } from "lucide-react";
import {
	formatBahtAmount,
	formatPharmacyQuantity,
	formatPharmacyStorageConditionLabel,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useVaccinationRecordSheet } from "#/client/features/encounters/hooks/use-vaccination-record-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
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
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { formatShortThaiDate } from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function VaccinationRecordSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		isFulfillPlanMode,
		planTarget,
		petName,
		petCode,
		activeSource,
		activeEntryMode,
		activeCategory,
		createNextPlan,
		selectedCoreService,
		selectedProduct,
		selectedLot,
		parsedQtyDispensed,
		qtyExceedsStock,
		projectedRemainingQty,
		safetyWarnings,
		mustAssignSupervisingVet,
		categoryOptions,
		entryModeOptions,
		sourceOptions,
		vaccineCategoryOptions,
		routeOptions,
		serviceSelectOptions,
		vetSelectOptions,
		productSelectOptions,
		lotSelectOptions,
		handleProductChange,
		handleLotChange,
		switchEntryMode,
		handleSourceChange,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useVaccinationRecordSheet();

	const isInClinicInventoryMode =
		activeSource === "IN_CLINIC" && activeEntryMode === "inventory";

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={Syringe}>
						{isFulfillPlanMode
							? "บันทึกการฉีดวัคซีนตามแผน"
							: "บันทึกการให้วัคซีน / ป้องกันโรค"}
					</AppSheetTitle>
					<AppSheetDescription>
						บันทึกข้อมูลเข้าสมุดวัคซีนของ {petName} ({petCode})
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{isFulfillPlanMode && planTarget ? (
						<AppAlert
							alertType="info"
							title={`ฉีดตามแผน: ${planTarget.itemName}`}
							description={`กำหนดเดิม ${formatShortThaiDate(planTarget.plannedDueDate)} · เมื่อบันทึกสำเร็จ ระบบจะปรับสถานะแผนเดิมเป็นเสร็จสิ้นและอัปเดตตารางติดตามอัตโนมัติ`}
						/>
					) : null}

					{safetyWarnings.map((warning) => (
						<AppAlert
							key={warning.key}
							alertType={warning.level === "exact" ? "negative" : "warning"}
							title={warning.title}
							description={warning.summary}
						/>
					))}

					{mustAssignSupervisingVet && activeSource === "IN_CLINIC" ? (
						<AppAlert
							alertType="warning"
							title="ต้องระบุสัตวแพทย์ผู้รับผิดชอบ"
							description="ผู้ช่วยสัตวแพทย์สามารถลงมือฉีดและบันทึกข้อมูลได้ แต่ต้องเลือกสัตวแพทย์ผู้รับผิดชอบประจำหัตถการนี้กำกับทุกครั้ง"
						/>
					) : null}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกการให้วัคซีนได้"
							description={submitError}
						/>
					) : null}

					<form
						id={formId}
						className="flex flex-col gap-4"
						onChange={() => clearSubmitError()}
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<AppFieldSet>
							<AppFieldLegend>แหล่งที่มาและประเภทบริการ</AppFieldLegend>

							<form.Field name="source">
								{(field) => (
									<div className="flex flex-col gap-2">
										<AppFieldLabel>แหล่งที่มาของการรับบริการ</AppFieldLabel>
										<ToggleGroup
											value={[field.state.value]}
											onValueChange={(nextValues) => {
												const matched = sourceOptions.find(
													(option) => option.value === nextValues[0],
												);
												if (matched) {
													handleSourceChange(matched.value);
												}
											}}
											variant="outline"
											className="flex-wrap justify-start"
										>
											{sourceOptions.map((option) => (
												<AppToggleGroupItem
													key={option.value}
													value={option.value}
													disabled={
														isFulfillPlanMode && option.value !== "IN_CLINIC"
													}
												>
													{option.label}
												</AppToggleGroupItem>
											))}
										</ToggleGroup>
									</div>
								)}
							</form.Field>

							<form.Field name="category">
								{(field) => (
									<div className="flex flex-col gap-2">
										<AppFieldLabel>หมวดหมู่โปรแกรมป้องกันโรค</AppFieldLabel>
										<ToggleGroup
											value={[field.state.value]}
											onValueChange={(nextValues) => {
												const matched = categoryOptions.find(
													(option) => option.value === nextValues[0],
												);
												if (matched) {
													field.handleChange(matched.value);
												}
											}}
											variant="outline"
											className="flex-wrap justify-start"
										>
											{categoryOptions.map((option) => (
												<AppToggleGroupItem
													key={option.value}
													value={option.value}
												>
													{option.label}
												</AppToggleGroupItem>
											))}
										</ToggleGroup>
									</div>
								)}
							</form.Field>

							<form.AppField name="administeredDate">
								{(field) => (
									<field.DateField
										label="วันที่ฉีดหรือให้ยา"
										required
										disableFuture
										disabled={isSubmitting}
									/>
								)}
							</form.AppField>

							{activeCategory === "VACCINE" ? (
								<form.Field name="vaccineCategory">
									{(field) => (
										<div className="flex flex-col gap-2">
											<AppFieldLabel>
												<span>ความสำคัญของวัคซีน</span>
												{activeSource === "IN_CLINIC" ? (
													<span className="font-bold text-destructive">*</span>
												) : null}
											</AppFieldLabel>
											<ToggleGroup
												value={field.state.value ? [field.state.value] : []}
												onValueChange={(nextValues) => {
													const matched = vaccineCategoryOptions.find(
														(option) => option.value === nextValues[0],
													);
													if (matched) {
														field.handleChange(matched.value);
													}
												}}
												variant="outline"
												className="flex-wrap justify-start"
											>
												{vaccineCategoryOptions.map((option) => (
													<AppToggleGroupItem
														key={option.value}
														value={option.value}
													>
														{option.label}
													</AppToggleGroupItem>
												))}
											</ToggleGroup>
										</div>
									)}
								</form.Field>
							) : null}
						</AppFieldSet>

						{activeSource === "IN_CLINIC" ? (
							<AppFieldSet>
								<AppFieldLegend>ตัดสต็อกและติดตามล็อตจากคลังยา</AppFieldLegend>

								<form.Field name="entryMode">
									{(field) => (
										<div className="flex flex-col gap-2">
											<AppFieldLabel>วิธีการระบุสินค้าและล็อตยา</AppFieldLabel>
											<ToggleGroup
												value={[field.state.value]}
												onValueChange={(nextValues) => {
													const matched = entryModeOptions.find(
														(option) => option.value === nextValues[0],
													);
													if (matched) {
														switchEntryMode(matched.value);
													}
												}}
												variant="outline"
												className="flex-wrap justify-start"
											>
												{entryModeOptions.map((option) => (
													<AppToggleGroupItem
														key={option.value}
														value={option.value}
													>
														{option.label}
													</AppToggleGroupItem>
												))}
											</ToggleGroup>
										</div>
									)}
								</form.Field>

								{isInClinicInventoryMode ? (
									<>
										<form.Field name="productId">
											{(field) => {
												const firstError = field.state.meta.errors[0];
												const isInvalid = Boolean(firstError);
												return (
													<Field data-invalid={isInvalid}>
														<div className="flex flex-wrap items-center justify-between gap-2">
															<AppFieldLabel htmlFor={field.name}>
																<span>สินค้าในคลังยาและวัคซีน</span>
																<span className="font-bold text-destructive">
																	*
																</span>
															</AppFieldLabel>
															<Button
																type="button"
																variant="link"
																size="xs"
																disabled={isSubmitting}
																onClick={() => switchEntryMode("manual")}
															>
																ไม่มีสินค้าในคลัง? สลับไปกรอกเอง
															</Button>
														</div>
														<Select
															items={productSelectOptions}
															value={field.state.value || null}
															disabled={isSubmitting}
															onValueChange={(nextValue) => {
																if (nextValue) {
																	handleProductChange(nextValue);
																}
															}}
														>
															<AppSelectTrigger
																id={field.name}
																className="w-full"
																aria-invalid={isInvalid}
															>
																<SelectValue placeholder="เลือกสินค้าวัคซีนหรือยาป้องกันโรคจากคลัง" />
															</AppSelectTrigger>
															<AppSelectContent alignItemWithTrigger={false}>
																<SelectGroup>
																	{productSelectOptions.map((option) => (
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
														<AppFieldDescription className="leading-relaxed">
															{selectedProduct
																? `ผู้ผลิต: ${selectedProduct.manufacturerName ?? "ไม่ระบุ"} · การจัดเก็บ: ${formatPharmacyStorageConditionLabel(selectedProduct.storageCondition)}`
																: "ระบบจะช่วยจัดเรียงสินค้าตามหมวดหมู่และเลือกล็อตที่หมดอายุก่อนให้อัตโนมัติ"}
														</AppFieldDescription>
														{firstError ? (
															<AppFieldError>
																{String(firstError)}
															</AppFieldError>
														) : null}
													</Field>
												);
											}}
										</form.Field>

										{selectedProduct ? (
											<form.Field name="lotId">
												{(field) => {
													const firstError = field.state.meta.errors[0];
													const isInvalid = Boolean(firstError);
													return (
														<Field data-invalid={isInvalid}>
															<AppFieldLabel htmlFor={field.name}>
																<span>ล็อตสินค้า (เรียงตามวันหมดอายุก่อน-หลัง)</span>
																<span className="font-bold text-destructive">
																	*
																</span>
															</AppFieldLabel>
															<Select
																items={lotSelectOptions}
																value={field.state.value || null}
																disabled={
																	isSubmitting || lotSelectOptions.length === 0
																}
																onValueChange={(nextValue) => {
																	if (nextValue) {
																		handleLotChange(nextValue);
																	}
																}}
															>
																<AppSelectTrigger
																	id={field.name}
																	className="w-full"
																	aria-invalid={isInvalid}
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
															<AppFieldDescription className="leading-relaxed">
																ระบบล็อกล็อตที่หมดอายุ กักกันห้ามใช้
																หรือหมดสต็อกไว้เพื่อความปลอดภัยในการใช้งาน
															</AppFieldDescription>
															{firstError ? (
																<AppFieldError>
																	{String(firstError)}
																</AppFieldError>
															) : null}
														</Field>
													);
												}}
											</form.Field>
										) : null}

										<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
											<form.Field name="qtyDispensed">
												{(field) => {
													const firstError = field.state.meta.errors[0];
													const isInvalid =
														Boolean(firstError) || qtyExceedsStock;
													return (
														<Field data-invalid={isInvalid}>
															<AppFieldLabel htmlFor={field.name}>
																<span>จำนวนที่เบิกตัดสต็อก</span>
																<span className="font-bold text-destructive">
																	*
																</span>
															</AppFieldLabel>
															<AppInputGroup>
																<AppInputGroupInput
																	id={field.name}
																	type="number"
																	step="any"
																	min="0.001"
																	value={field.state.value}
																	disabled={isSubmitting || !selectedProduct}
																	aria-invalid={isInvalid}
																	className="tabular-nums"
																	onBlur={field.handleBlur}
																	onChange={(event) =>
																		field.handleChange(event.target.value)
																	}
																/>
																<InputGroupAddon align="inline-end">
																	<span>
																		{selectedProduct?.baseUnit ?? "หน่วย"}
																	</span>
																</InputGroupAddon>
															</AppInputGroup>
															{qtyExceedsStock && selectedLot ? (
																<AppFieldError>
																	จำนวนที่เบิกเกินยอดคงเหลือในล็อตนี้ (คงเหลือ{" "}
																	{formatPharmacyQuantity(
																		selectedLot.qtyOnHand,
																	)}{" "}
																	{selectedLot.baseUnit})
																</AppFieldError>
															) : firstError ? (
																<AppFieldError>
																	{String(firstError)}
																</AppFieldError>
															) : selectedLot ? (
																<AppFieldDescription className="tabular-nums">
																	คงเหลือในล็อตนี้{" "}
																	{formatPharmacyQuantity(
																		selectedLot.qtyOnHand,
																	)}{" "}
																	{selectedLot.baseUnit}
																</AppFieldDescription>
															) : null}
														</Field>
													);
												}}
											</form.Field>

											<form.AppField name="doseVolume">
												{(field) => (
													<field.TextField
														label="ขนาดหรือปริมาณที่ให้สัตว์เลี้ยง"
														disabled={isSubmitting}
														placeholder="เช่น 1.0 mL, 1 เม็ด"
													/>
												)}
											</form.AppField>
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
													<ItemTitle>
														ยืนยันการตัดสต็อกใช้ในคลินิก (ไม่คิดเงินซ้ำจากคลัง)
													</ItemTitle>
													<ItemDescription className="line-clamp-none text-sm leading-relaxed tabular-nums">
														ระบบจะเบิก{" "}
														{formatPharmacyQuantity(parsedQtyDispensed)}{" "}
														{selectedProduct.baseUnit} จากล็อต{" "}
														{selectedLot.lotNumber} (คงเหลือหลังตัด{" "}
														{formatPharmacyQuantity(projectedRemainingQty)}{" "}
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
							</AppFieldSet>
						) : null}

						<AppFieldSet>
							<AppFieldLegend>รายละเอียดทางคลินิกของรายการที่ให้</AppFieldLegend>

							<form.AppField name="itemName">
								{(field) => (
									<field.TextField
										label="ชื่อวัคซีนหรือผลิตภัณฑ์"
										required
										disabled={isSubmitting}
										placeholder="เช่น Nobivac DHPPi+L, Purevax Rabies"
									/>
								)}
							</form.AppField>

							<form.AppField name="targetDiseases">
								{(field) => (
									<field.TextField
										label="โรคเป้าหมายที่ป้องกัน"
										required
										disabled={isSubmitting}
										placeholder="เช่น หัดสุนัข ลำไส้อักเสบ โรคพิษสุนัขบ้า"
									/>
								)}
							</form.AppField>

							{!isInClinicInventoryMode ? (
								<>
									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<form.AppField name="lotNumber">
											{(field) => (
												<field.TextField
													label="เลขล็อตผลิตภัณฑ์"
													required={activeSource === "IN_CLINIC"}
													disabled={isSubmitting}
													placeholder="เช่น NB-2611A"
													className="tabular-nums"
												/>
											)}
										</form.AppField>

										<form.AppField name="expiryDate">
											{(field) => (
												<field.DateField
													label="วันหมดอายุของผลิตภัณฑ์"
													required={activeSource === "IN_CLINIC"}
													disabled={isSubmitting}
													description="ต้องไม่น้อยกว่าวันที่ฉีดหรือให้ยา"
												/>
											)}
										</form.AppField>
									</div>

									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<form.AppField name="manufacturer">
											{(field) => (
												<field.TextField
													label="บริษัทผู้ผลิต"
													disabled={isSubmitting}
													placeholder="เช่น MSD Animal Health, Zoetis"
												/>
											)}
										</form.AppField>

										<form.AppField name="doseVolume">
											{(field) => (
												<field.TextField
													label="ปริมาณที่ใช้"
													disabled={isSubmitting}
													placeholder="เช่น 1.0 mL, 1 เม็ด"
												/>
											)}
										</form.AppField>
									</div>
								</>
							) : null}

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="route">
									{(field) => (
										<field.SelectField
											label="ช่องทางการให้ยา/วัคซีน"
											options={routeOptions}
											placeholder="เลือกช่องทางการให้"
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								<form.AppField name="injectionSite">
									{(field) => (
										<field.TextField
											label="ตำแหน่งที่ฉีดหรือให้ยา"
											disabled={isSubmitting}
											placeholder="เช่น หลังคอ, สะโพกขวา"
										/>
									)}
								</form.AppField>
							</div>
						</AppFieldSet>

						{activeSource === "IN_CLINIC" ? (
							<AppFieldSet>
								<AppFieldLegend>ค่าบริการคลินิกและสัตวแพทย์ผู้รับผิดชอบ</AppFieldLegend>

								<form.AppField name="serviceCatalogId">
									{(field) => (
										<field.SelectField
											label="รายการบริการจากคลังบริการกลาง (เชื่อมคิดเงิน)"
											options={serviceSelectOptions}
											placeholder="เลือกรายการบริการวัคซีนหรือป้องกันโรค"
											description={
												selectedCoreService
													? `ค่าบริการมาตรฐาน: ${formatBahtAmount(selectedCoreService.unitPrice)}`
													: "ระบบจะแนบราคาบริการ ณ วันที่ให้วัคซีนเพื่อส่งต่อไปยังการคิดเงิน"
											}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								<form.AppField name="responsibleVeterinarianId">
									{(field) => (
										<field.SelectField
											label="สัตวแพทย์ผู้รับผิดชอบ"
											options={vetSelectOptions}
											placeholder="เลือกสัตวแพทย์ผู้รับผิดชอบ"
											description={
												mustAssignSupervisingVet
													? "จำเป็นต้องเลือกสัตวแพทย์กำกับดูแลสำหรับรายการที่ผู้ช่วยเป็นผู้ฉีด"
													: "สัตวแพทย์ผู้รับรองการให้วัคซีนในเคสนี้"
											}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>
							</AppFieldSet>
						) : (
							<AppFieldSet>
								<AppFieldLegend>ข้อมูลคลินิกภายนอกหรือคำบอกเล่า</AppFieldLegend>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<form.AppField name="externalClinicName">
										{(field) => (
											<field.TextField
												label="ชื่อคลินิกหรือโรงพยาบาลสัตว์เดิม"
												required={activeSource === "EXTERNAL_CLINIC"}
												disabled={isSubmitting}
												placeholder="ระบุชื่อคลินิกที่ฉีดให้"
											/>
										)}
									</form.AppField>

									<form.AppField name="externalVetName">
										{(field) => (
											<field.TextField
												label="ชื่อสัตวแพทย์ในสมุดเดิม (ถ้ามี)"
												disabled={isSubmitting}
												placeholder="ระบุชื่อหมอหากปรากฏในสมุดวัคซีน"
											/>
										)}
									</form.AppField>
								</div>
							</AppFieldSet>
						)}

						<AppFieldSet>
							<AppFieldLegend>การวางแผนเข็มถัดไปและหมายเหตุ</AppFieldLegend>

							<form.Field name="createNextPlan">
								{(field) => (
									<div className="flex items-start justify-between gap-4 rounded-xl bg-muted p-4">
										<div className="flex flex-col gap-1">
											<AppFieldLabel htmlFor={field.name}>
												วางแผนวัคซีนเข็มถัดไปและส่งเข้าตารางนัดติดตามทันที
											</AppFieldLabel>
											<AppFieldDescription>
												เปิดเพื่อให้ระบบสร้างแผนในสมุดวัคซีนและกระดานติดตามนัดหมายอัตโนมัติ
											</AppFieldDescription>
										</div>
										<Switch
											id={field.name}
											checked={field.state.value}
											disabled={isSubmitting}
											onCheckedChange={(checked) => field.handleChange(checked)}
										/>
									</div>
								)}
							</form.Field>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="nextDueDate">
									{(field) => (
										<field.DateField
											label="วันครบกำหนดครั้งถัดไป"
											required={createNextPlan}
											disabled={isSubmitting}
										/>
									)}
								</form.AppField>

								{createNextPlan ? (
									<form.AppField name="nextPlanDoseSequence">
										{(field) => (
											<field.TextField
												label="ชื่อรอบหรือลำดับเข็มถัดไป"
												disabled={isSubmitting}
												placeholder="เช่น เข็มที่ 3, กระตุ้นประจำปี"
											/>
										)}
									</form.AppField>
								) : null}
							</div>

							<form.AppField name="notes">
								{(field) => (
									<field.TextareaField
										label="หมายเหตุหลังให้วัคซีน (ถ้ามี)"
										rows={2}
										disabled={isSubmitting}
										placeholder="เช่น สัตว์เลี้ยงปกติหลังเฝ้าระวัง 15 นาที..."
									/>
								)}
							</form.AppField>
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
								<span>กำลังบันทึกสมุดวัคซีน...</span>
							</>
						) : (
							<span>
								{isFulfillPlanMode ? "บันทึกฉีดตามแผน" : "บันทึกประวัติวัคซีน"}
							</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
