import { HeartPulse, Loader2 } from "lucide-react";
import { useRecordVitalSignSheet } from "#/client/features/encounters/hooks/use-record-vital-sign-sheet";
import { MUCOUS_MEMBRANE_SELECT_OPTIONS } from "#/client/features/encounters/models/encounters-forms.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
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
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function RecordVitalSignSheet() {
	const {
		formId,
		form,
		open,
		onOpenChange,
		petName,
		petCode,
		isSubmitting,
		submitError,
		clearSubmitError,
	} = useRecordVitalSignSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<AppSheetHeader className="gap-2 p-4 md:p-6">
					<AppSheetTitle icon={HeartPulse} className="pr-8">
						บันทึกสัญญาณชีพ
					</AppSheetTitle>
					<AppSheetDescription>
						บันทึกค่าตรวจวัดทางคลินิกของ {petName} ({petCode})
						โดยระบบจะจัดเก็บเป็นประวัติต่อเนื่องตามเวลาจริงทุกครั้งที่วัดซ้ำ
					</AppSheetDescription>
				</AppSheetHeader>

				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
					{submitError ? (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกสัญญาณชีพได้"
							description={submitError}
						/>
					) : null}

					<form
						id={formId}
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
						noValidate
						className="flex flex-col gap-6"
					>
						<AppFieldSet>
							<AppFieldLegend>สัญญาณชีพหลัก</AppFieldLegend>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
								<form.Field name="temperatureCInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													อุณหภูมิร่างกาย
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="decimal"
														placeholder="38.5"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>°C</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>

								<form.Field name="heartRateBpmInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>ชีพจร</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="numeric"
														placeholder="110"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>ครั้ง/นาที</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>

								<form.Field name="respiratoryRateBpmInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													อัตราการหายใจ
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="numeric"
														placeholder="24"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>ครั้ง/นาที</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>
							</div>
						</AppFieldSet>

						<AppFieldSet>
							<AppFieldLegend>การประเมินทางคลินิกเพิ่มเติม</AppFieldLegend>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<form.AppField name="mucousMembrane">
									{(field) => (
										<field.SelectField
											label="สีเยื่อเมือก"
											options={MUCOUS_MEMBRANE_SELECT_OPTIONS}
											placeholder="เลือกสีเยื่อเมือก"
										/>
									)}
								</form.AppField>

								<form.Field name="crtSecondsInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													ระยะเวลาเลือดไหลกลับ (CRT)
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="decimal"
														placeholder="1.5"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>วินาที</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>
							</div>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
								<form.Field name="dehydrationPercentInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													ภาวะขาดน้ำ
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="numeric"
														placeholder="5"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>%</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>

								<form.Field name="bcsScoreInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													คะแนน BCS (1–9)
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="numeric"
														placeholder="5"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>/ 9</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>

								<form.Field name="painScoreInput">
									{(field) => {
										const firstError = extractFormErrorMessage(
											field.state.meta.errors[0],
										);
										const isInvalid = Boolean(firstError);
										return (
											<Field data-invalid={isInvalid}>
												<AppFieldLabel htmlFor={field.name}>
													ความเจ็บปวด (0–10)
												</AppFieldLabel>
												<AppInputGroup>
													<AppInputGroupInput
														id={field.name}
														name={field.name}
														inputMode="numeric"
														placeholder="2"
														value={field.state.value}
														aria-invalid={isInvalid}
														className="tabular-nums"
														onBlur={field.handleBlur}
														onChange={(event) => {
															clearSubmitError();
															field.handleChange(event.target.value);
														}}
													/>
													<InputGroupAddon align="inline-end">
														<InputGroupText>/ 10</InputGroupText>
													</InputGroupAddon>
												</AppInputGroup>
												{firstError ? (
													<AppFieldError>{firstError}</AppFieldError>
												) : null}
											</Field>
										);
									}}
								</form.Field>
							</div>

							<form.AppField name="notes">
								{(field) => (
									<field.TextareaField
										label="หมายเหตุขณะตรวจวัด"
										rows={2}
										placeholder="ระบุอาการร่วม เช่น หอบเหนื่อย ดิ้นมากตอนวัด หรือการวัดซ้ำหลังให้ยา..."
										className="leading-relaxed"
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
								<span>กำลังบันทึกสัญญาณชีพ...</span>
							</>
						) : (
							<span>บันทึกสัญญาณชีพ</span>
						)}
					</Button>
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
