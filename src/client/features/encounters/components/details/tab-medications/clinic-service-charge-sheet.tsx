import { Loader2, ReceiptText, Stethoscope } from "lucide-react";
import { formatBahtAmount } from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useClinicServiceChargeSheet } from "#/client/features/encounters/hooks/use-clinic-service-charge-sheet";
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
import { Button } from "#/client/shared/shadcn/components/ui/button";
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
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function ClinicServiceChargeSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		serviceSelectOptions,
		selectedService,
		estimatedLineTotalLabel,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useClinicServiceChargeSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={!isSubmitting}
				className="flex flex-col gap-0 p-0"
			>
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<div className="flex flex-wrap items-center gap-2 pr-8">
						<AppSheetTitle icon={Stethoscope}>
							เพิ่มค่าบริการตรวจและหัตถการในห้องตรวจ
						</AppSheetTitle>
						<GhostBadge className="text-xs tabular-nums">{petCode}</GhostBadge>
					</div>
					<AppSheetDescription>
						เลือกรายการบริการตรวจหรือหัตถการจากทะเบียนบริการหลักสำหรับ {petName}{" "}
						เพื่อบันทึกเข้ารายการค่าใช้จ่ายของเคส
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกค่าบริการได้"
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
								<Stethoscope aria-hidden="true" />
								<span>รายละเอียดบริการและหัตถการ</span>
							</AppFieldLegend>

							<FieldContent className="flex flex-col gap-4">
								<form.Field name="serviceCatalogId">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										const errorId = `${field.name}-error`;
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													<span>รายการบริการหรือหัตถการ</span>
													<span className="font-bold text-destructive">*</span>
												</AppFieldLabel>
												<Select
													items={serviceSelectOptions}
													value={field.state.value || null}
													disabled={isSubmitting}
													onValueChange={(nextValue) => {
														if (nextValue) {
															field.handleChange(nextValue);
														}
													}}
												>
													<AppSelectTrigger
														id={field.name}
														className="w-full"
														aria-invalid={isInvalid}
														aria-describedby={isInvalid ? errorId : undefined}
													>
														<SelectValue placeholder="เลือกบริการตรวจหรือหัตถการจากทะเบียนกลาง" />
													</AppSelectTrigger>
													<AppSelectContent alignItemWithTrigger={false}>
														<SelectGroup>
															{serviceSelectOptions.map((option) => (
																<SelectItem
																	key={option.value}
																	value={option.value}
																>
																	{option.label}
																</SelectItem>
															))}
														</SelectGroup>
													</AppSelectContent>
												</Select>
												<AppFieldDescription className="leading-relaxed">
													{selectedService
														? `หมวด: ${selectedService.categoryLabel} · ราคาต่อหน่วย ${formatBahtAmount(selectedService.unitPrice)}`
														: "แสดงบริการตรวจรักษา หัตถการ และทำแผลจากทะเบียนบริการหลัก"}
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

								<form.Field name="quantity">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										const errorId = `${field.name}-error`;
										return (
											<Field
												data-invalid={isInvalid}
												className="w-full max-w-48"
											>
												<AppFieldLabel htmlFor={field.name}>
													<span>จำนวนครั้งที่ให้บริการ</span>
													<span className="font-bold text-destructive">*</span>
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="numeric"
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
														<InputGroupText>ครั้ง</InputGroupText>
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

								<form.AppField name="notes">
									{(field) => (
										<field.TextareaField
											label="หมายเหตุหัตถการ (ถ้ามี)"
											rows={3}
											disabled={isSubmitting}
											placeholder="ระบุรายละเอียดเพิ่มเติม เช่น ตำแหน่งที่ทำแผล หรือหัตถการย่อย"
											className="leading-relaxed"
										/>
									)}
								</form.AppField>

								{selectedService && estimatedLineTotalLabel ? (
									<Item variant="muted" className="gap-3 p-4">
										<ItemMedia
											variant="icon"
											className="size-9 rounded-xl bg-primary/10 text-primary"
										>
											<ReceiptText aria-hidden="true" />
										</ItemMedia>
										<ItemContent className="gap-1">
											<ItemTitle className="text-sm font-medium">
												สรุปรายการที่จะบันทึกเข้ารายการค่าบริการ
											</ItemTitle>
											<ItemDescription className="line-clamp-none text-sm leading-relaxed tabular-nums">
												{selectedService.serviceName} — ยอดรวม{" "}
												<strong className="font-semibold text-foreground">
													{estimatedLineTotalLabel}
												</strong>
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
							<span>บันทึกค่าบริการเข้าเคส</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
