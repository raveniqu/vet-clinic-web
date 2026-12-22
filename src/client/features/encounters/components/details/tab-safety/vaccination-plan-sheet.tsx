import { CalendarClock, Loader2 } from "lucide-react";
import {
	formatPharmacyQuantity,
	formatPharmacyStorageConditionLabel,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useVaccinationPlanSheet } from "#/client/features/encounters/hooks/use-vaccination-plan-sheet";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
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
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function VaccinationPlanSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		categoryOptions,
		productSelectOptions,
		selectedProduct,
		safetyWarnings,
		handleProductSelect,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useVaccinationPlanSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={CalendarClock}>
						วางแผนวัคซีน / โปรแกรมป้องกันโรคล่วงหน้า
					</AppSheetTitle>
					<AppSheetDescription>
						แผนที่สร้างสำหรับ {petName} ({petCode})
						จะถูกเชื่อมเข้าสมุดวัคซีนและกระดานติดตามนัดหมายอัตโนมัติ
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{safetyWarnings.map((warning) => (
						<AppAlert
							key={warning.key}
							alertType={warning.level === "exact" ? "negative" : "warning"}
							title={warning.title}
							description={warning.summary}
						/>
					))}

					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกแผนวัคซีนได้"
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
							<AppFieldLegend>รายการวัคซีนหรือโปรแกรมป้องกันโรค</AppFieldLegend>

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

							<form.Field name="productId">
								{(field) => (
									<Field>
										<AppFieldLabel htmlFor={field.name}>
											สินค้าแนะนำจากคลังยาและวัคซีน (ไม่บังคับ)
										</AppFieldLabel>
										<Select
											items={productSelectOptions}
											value={field.state.value || "NONE"}
											disabled={isSubmitting}
											onValueChange={(nextValue) => {
												if (nextValue) {
													handleProductSelect(nextValue);
												}
											}}
										>
											<AppSelectTrigger id={field.name} className="w-full">
												<SelectValue placeholder="เลือกสินค้าแนะนำจากคลัง (ถ้ามี)" />
											</AppSelectTrigger>
											<AppSelectContent alignItemWithTrigger={false}>
												<SelectGroup>
													{productSelectOptions.map((option) => (
														<SelectItem key={option.value} value={option.value}>
															{option.label}
														</SelectItem>
													))}
												</SelectGroup>
											</AppSelectContent>
										</Select>
										<AppFieldDescription className="tabular-nums">
											{selectedProduct
												? `ผู้ผลิต: ${selectedProduct.manufacturerName ?? "ไม่ระบุ"} · คงเหลือพร้อมใช้ ${formatPharmacyQuantity(selectedProduct.usableQtyOnHand)} ${selectedProduct.baseUnit} (${formatPharmacyStorageConditionLabel(selectedProduct.storageCondition)})`
												: "เมื่อผูกสินค้าไว้ ระบบจะเลือกสินค้าและล็อตที่ใกล้หมดอายุที่สุดให้ทันทีเมื่อกดฉีดตามแผน"}
										</AppFieldDescription>
										{field.state.meta.errors[0] ? (
											<AppFieldError>
												{String(field.state.meta.errors[0])}
											</AppFieldError>
										) : null}
									</Field>
								)}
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
						</AppFieldSet>

						<AppFieldSet>
							<AppFieldLegend>ช่วงเวลาที่อนุญาตให้ฉีดได้ (ไม่บังคับ)</AppFieldLegend>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="earliestValidDate">
									{(field) => (
										<field.DateField
											label="เริ่มฉีดได้เร็วสุด"
											disabled={isSubmitting}
											description="ต้องไม่เกินวันครบกำหนดที่ตั้งไว้"
										/>
									)}
								</form.AppField>

								<form.AppField name="latestValidDate">
									{(field) => (
										<field.DateField
											label="ควรฉีดไม่เกินวันที่"
											disabled={isSubmitting}
											description="ต้องไม่น้อยกว่าวันครบกำหนดที่ตั้งไว้"
										/>
									)}
								</form.AppField>
							</div>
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
								<span>กำลังบันทึกแผน...</span>
							</>
						) : (
							<span>สร้างแผนวัคซีน</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
