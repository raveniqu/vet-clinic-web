import { cn } from "cn";
import { ChevronDown, Clock } from "lucide-react";
import { useClinicServicesServiceEditTabDuration } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-edit-tab-duration";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	Field,
	FieldContent,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";

export function ClinicServicesServiceEditTabDuration() {
	const {
		values,
		errors,
		durationPresets,
		totalDurationPreview,
		vatStatusHint,
		isAdvancedOpen,
		setIsAdvancedOpen,
		isFormDisabled,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
	} = useClinicServicesServiceEditTabDuration();

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend className="flex items-center gap-2">
				<Clock className="size-4" aria-hidden="true" />
				<span>ระยะเวลาและเงื่อนไขการให้บริการ</span>
			</AppFieldLegend>

			<Field
				data-invalid={Boolean(errors.defaultDurationMinutes)}
				className="gap-2"
			>
				<AppFieldLabel htmlFor="edit-service-duration">
					ระยะเวลาบริการมาตรฐาน
				</AppFieldLabel>
				<div className="flex flex-col gap-4">
					<div className="flex flex-wrap gap-2">
						{durationPresets.map((minutes) => {
							const isSelected =
								values.defaultDurationMinutes === String(minutes);
							return (
								<Button
									key={minutes}
									type="button"
									size="xs"
									variant={isSelected ? "outline" : "ghost"}
									className={cn(
										"min-w-16",
										isSelected
											? BUTTON_TRANSLUCENT_IDLE
											: BUTTON_TRANSLUCENT_HOVER,
									)}
									disabled={isFormDisabled}
									onClick={() => handleDurationPresetSelect(minutes)}
								>
									{minutes} นาที
								</Button>
							);
						})}
					</div>
					<AppInputGroup>
						<InputGroupAddon align="inline-start">
							<InputGroupText>
								<Clock className="size-4" aria-hidden="true" />
							</InputGroupText>
						</InputGroupAddon>
						<AppInputGroupInput
							id="edit-service-duration"
							inputMode="numeric"
							value={values.defaultDurationMinutes}
							onChange={handleDurationChange}
							disabled={isFormDisabled}
							aria-invalid={Boolean(errors.defaultDurationMinutes)}
						/>
						<InputGroupAddon align="inline-end">
							<InputGroupText>นาที</InputGroupText>
						</InputGroupAddon>
					</AppInputGroup>
				</div>
				<AppFieldDescription className="text-xs leading-relaxed">
					เวลารวมต่อ 1 นัดหมาย (รวมเวลาเตรียม/เก็บ): {totalDurationPreview} นาที
				</AppFieldDescription>
				{errors.defaultDurationMinutes && (
					<AppFieldError>{errors.defaultDurationMinutes}</AppFieldError>
				)}
			</Field>

			<div className="flex flex-col gap-3 pt-1">
				<Field orientation="horizontal">
					<Checkbox
						id="edit-service-requires-appointment"
						checked={values.requiresAppointment}
						onCheckedChange={handleRequiresAppointmentChange}
						disabled={isFormDisabled}
					/>
					<FieldContent className="gap-1">
						<FieldLabel
							htmlFor="edit-service-requires-appointment"
							className="cursor-pointer text-sm leading-snug font-medium"
						>
							ต้องทำการนัดหมายล่วงหน้า
						</FieldLabel>
					</FieldContent>
				</Field>

				<Field orientation="horizontal">
					<Checkbox
						id="edit-service-requires-vet"
						checked={values.requiresVeterinarian}
						onCheckedChange={handleRequiresVeterinarianChange}
						disabled={isFormDisabled}
					/>
					<FieldContent className="gap-1">
						<FieldLabel
							htmlFor="edit-service-requires-vet"
							className="cursor-pointer text-sm leading-snug font-medium"
						>
							ต้องระบุสัตวแพทย์ผู้ดูแล
						</FieldLabel>
					</FieldContent>
				</Field>

				<Field orientation="horizontal">
					<Checkbox
						id="edit-service-is-taxable"
						checked={values.isTaxable}
						onCheckedChange={handleIsTaxableChange}
						disabled={isFormDisabled}
					/>
					<FieldContent className="gap-1">
						<FieldLabel
							htmlFor="edit-service-is-taxable"
							className="cursor-pointer text-sm leading-snug font-medium"
						>
							คิดภาษีมูลค่าเพิ่ม (VAT)
						</FieldLabel>
						<AppFieldDescription className="text-xs leading-relaxed">
							{vatStatusHint}
						</AppFieldDescription>
					</FieldContent>
				</Field>
			</div>

			<Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
				<CollapsibleTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>ตั้งค่าเวลาเตรียม/เก็บห้อง</span>
							<ChevronDown
								data-icon="inline-end"
								aria-hidden="true"
								className={
									isAdvancedOpen
										? "rotate-180 transition-transform"
										: "transition-transform"
								}
							/>
						</Button>
					}
				/>
				<CollapsibleContent className="flex flex-col gap-4 pt-3">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Field
							data-invalid={Boolean(errors.preBufferMinutes)}
							className="gap-2"
						>
							<AppFieldLabel htmlFor="edit-service-pre-buffer">
								เวลาเตรียมห้องก่อนเริ่ม (นาที)
							</AppFieldLabel>
							<AppInput
								id="edit-service-pre-buffer"
								inputMode="numeric"
								value={values.preBufferMinutes}
								onChange={handlePreBufferChange}
								disabled={isFormDisabled}
								aria-invalid={Boolean(errors.preBufferMinutes)}
							/>
							{errors.preBufferMinutes && (
								<AppFieldError>{errors.preBufferMinutes}</AppFieldError>
							)}
						</Field>

						<Field
							data-invalid={Boolean(errors.postBufferMinutes)}
							className="gap-2"
						>
							<AppFieldLabel htmlFor="edit-service-post-buffer">
								เวลาทำความสะอาดหลังจบ (นาที)
							</AppFieldLabel>
							<AppInput
								id="edit-service-post-buffer"
								inputMode="numeric"
								value={values.postBufferMinutes}
								onChange={handlePostBufferChange}
								disabled={isFormDisabled}
								aria-invalid={Boolean(errors.postBufferMinutes)}
							/>
							{errors.postBufferMinutes && (
								<AppFieldError>{errors.postBufferMinutes}</AppFieldError>
							)}
						</Field>
					</div>
				</CollapsibleContent>
			</Collapsible>
		</AppFieldSet>
	);
}
