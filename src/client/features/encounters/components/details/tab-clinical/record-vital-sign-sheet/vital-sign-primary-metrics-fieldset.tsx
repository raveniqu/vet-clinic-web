import { Activity } from "lucide-react";
import { useRecordVitalSignFormContext } from "#/client/features/encounters/contexts/record-vital-sign-form.context";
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
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";

export function VitalSignPrimaryMetricsFieldset() {
	const { form, clearSubmitError, isSubmitting } =
		useRecordVitalSignFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Activity aria-hidden="true" />
				<span>สัญญาณชีพพื้นฐาน</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-4">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<form.Field name="temperatureCInput">
						{(field) => {
							const firstError = extractFormErrorMessage(
								field.state.meta.errors[0],
							);
							const isInvalid = Boolean(firstError);
							const errorId = `${field.name}-error`;
							const descriptionId = `${field.name}-description`;
							return (
								<Field data-invalid={isInvalid} className="gap-2">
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
											disabled={isSubmitting}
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
											<InputGroupText>°C</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription
											id={descriptionId}
											className="tabular-nums"
										>
											เกณฑ์ปกติทั่วไป 38.0–39.2 °C
										</AppFieldDescription>
									)}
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
							const errorId = `${field.name}-error`;
							const descriptionId = `${field.name}-description`;
							return (
								<Field data-invalid={isInvalid} className="gap-2">
									<AppFieldLabel htmlFor={field.name}>ชีพจร</AppFieldLabel>
									<AppInputGroup>
										<AppInputGroupInput
											id={field.name}
											name={field.name}
											inputMode="numeric"
											placeholder="110"
											value={field.state.value}
											disabled={isSubmitting}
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
											<InputGroupText>ครั้ง/นาที</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription id={descriptionId}>
											อัตราการเต้นหัวใจต่อนาที
										</AppFieldDescription>
									)}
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
							const errorId = `${field.name}-error`;
							const descriptionId = `${field.name}-description`;
							return (
								<Field data-invalid={isInvalid} className="gap-2">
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
											disabled={isSubmitting}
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
											<InputGroupText>ครั้ง/นาที</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription id={descriptionId}>
											จำนวนครั้งที่หายใจต่อนาที
										</AppFieldDescription>
									)}
								</Field>
							);
						}}
					</form.Field>
				</div>
			</FieldContent>
		</AppFieldSet>
	);
}
