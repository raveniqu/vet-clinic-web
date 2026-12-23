import {
	AlertCircle,
	AlertTriangle,
	Flame,
	HeartPulse,
	Stethoscope,
} from "lucide-react";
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
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import type { EncounterMucousMembraneDto } from "#/shared/schemas/encounters/encounter-enums.schema";

function getMucousMembraneVisual(value: EncounterMucousMembraneDto) {
	if (value === "PINK") {
		return {
			Icon: HeartPulse,
			activeClassName: "aria-pressed:bg-primary/15 aria-pressed:text-primary",
		};
	}
	if (value === "CYANOTIC" || value === "INJECTED") {
		return {
			Icon: Flame,
			activeClassName:
				"aria-pressed:bg-destructive/15 aria-pressed:text-destructive",
		};
	}
	if (value === "ICTERIC") {
		return {
			Icon: AlertTriangle,
			activeClassName: "aria-pressed:bg-warning/15 aria-pressed:text-warning",
		};
	}
	return {
		Icon: AlertCircle,
		activeClassName: "aria-pressed:bg-warning/15 aria-pressed:text-warning",
	};
}

export function VitalSignAssessmentFieldset() {
	const {
		form,
		mucousMembraneOptions,
		mucousMembraneUnsetValue,
		clearSubmitError,
		isSubmitting,
	} = useRecordVitalSignFormContext();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Stethoscope aria-hidden="true" />
				<span>การประเมินทางคลินิกเพิ่มเติม</span>
			</AppFieldLegend>

			<FieldContent className="flex flex-col gap-5">
				<form.Field name="mucousMembrane">
					{(field) => {
						const activeValues =
							field.state.value &&
							field.state.value !== mucousMembraneUnsetValue
								? [field.state.value]
								: [];

						return (
							<Field className="gap-2">
								<AppFieldLabel>สีเยื่อเมือก</AppFieldLabel>
								<ToggleGroup
									multiple={false}
									spacing={2}
									value={activeValues}
									onValueChange={(nextValues) => {
										clearSubmitError();
										const picked = nextValues[0];
										field.handleChange(picked || mucousMembraneUnsetValue);
									}}
									variant="outline"
									className="w-full flex-wrap justify-start"
								>
									{mucousMembraneOptions.map((option) => {
										const { Icon, activeClassName } = getMucousMembraneVisual(
											option.value,
										);
										return (
											<AppToggleGroupItem
												key={option.value}
												value={option.value}
												disabled={isSubmitting}
												className={activeClassName}
											>
												<Icon aria-hidden="true" />
												<span>{option.label}</span>
											</AppToggleGroupItem>
										);
									})}
								</ToggleGroup>
								<AppFieldDescription>
									กดเลือกสีเยื่อเมือกที่ตรวจพบ หรือกดซ้ำเพื่อล้างค่า
								</AppFieldDescription>
							</Field>
						);
					}}
				</form.Field>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.Field name="crtSecondsInput">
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
										ระยะเวลาเลือดไหลกลับ (CRT)
									</AppFieldLabel>
									<AppInputGroup>
										<AppInputGroupInput
											id={field.name}
											name={field.name}
											inputMode="decimal"
											placeholder="1.5"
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
											<InputGroupText>วินาที</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription
											id={descriptionId}
											className="tabular-nums"
										>
											เกณฑ์ปกติไม่เกิน 2.0 วินาที
										</AppFieldDescription>
									)}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="dehydrationPercentInput">
						{(field) => {
							const firstError = extractFormErrorMessage(
								field.state.meta.errors[0],
							);
							const isInvalid = Boolean(firstError);
							const errorId = `${field.name}-error`;
							const descriptionId = `${field.name}-description`;
							return (
								<Field data-invalid={isInvalid} className="gap-2">
									<AppFieldLabel htmlFor={field.name}>ภาวะขาดน้ำ</AppFieldLabel>
									<AppInputGroup>
										<AppInputGroupInput
											id={field.name}
											name={field.name}
											inputMode="numeric"
											placeholder="5"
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
											<InputGroupText>%</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription
											id={descriptionId}
											className="tabular-nums"
										>
											ช่วงประเมิน 0–15%
										</AppFieldDescription>
									)}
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
							const errorId = `${field.name}-error`;
							const descriptionId = `${field.name}-description`;
							return (
								<Field data-invalid={isInvalid} className="gap-2">
									<AppFieldLabel htmlFor={field.name}>
										คะแนนความสมบูรณ์ของร่างกาย (BCS)
									</AppFieldLabel>
									<AppInputGroup>
										<AppInputGroupInput
											id={field.name}
											name={field.name}
											inputMode="numeric"
											placeholder="5"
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
											<InputGroupText>/ 9</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription
											id={descriptionId}
											className="tabular-nums"
										>
											สเกล 1–9 (สมดุล 4–5)
										</AppFieldDescription>
									)}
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
							const errorId = `${field.name}-error`;
							const descriptionId = `${field.name}-description`;
							return (
								<Field data-invalid={isInvalid} className="gap-2">
									<AppFieldLabel htmlFor={field.name}>
										คะแนนความเจ็บปวด
									</AppFieldLabel>
									<AppInputGroup>
										<AppInputGroupInput
											id={field.name}
											name={field.name}
											inputMode="numeric"
											placeholder="2"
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
											<InputGroupText>/ 10</InputGroupText>
										</InputGroupAddon>
									</AppInputGroup>
									{firstError ? (
										<AppFieldError id={errorId}>{firstError}</AppFieldError>
									) : (
										<AppFieldDescription
											id={descriptionId}
											className="tabular-nums"
										>
											สเกล 0–10 (0 = ไม่เจ็บปวด)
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
