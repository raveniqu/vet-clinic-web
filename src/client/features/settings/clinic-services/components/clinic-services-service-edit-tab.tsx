import { ChevronDown, Clock, FolderTree } from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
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
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import {
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_NAME_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesServiceEditTab } from "../hooks/use-clinic-services-service-edit-tab";

export function ClinicServicesServiceEditTab() {
	const {
		formId,
		service,
		formState,
		categoryOptions,
		statusOptions,
		activeStatusDescription,
		durationPresets,
		totalDurationPreview,
		vatStatusHint,
		isCategoryMoved,
		isAdvancedOpen,
		setIsAdvancedOpen,
		errorMessage,
		isFormDisabled,
		handleServiceNameChange,
		handleCategoryChange,
		handleDescriptionChange,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleDisplayOrderChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
		handleStatusChange,
		handleSubmit,
	} = useClinicServicesServiceEditTab();

	if (!service) return null;

	return (
		<form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-6">
			<AppFieldSet className="gap-4">
				<AppFieldLegend className="flex items-center gap-2">
					<FolderTree className="size-4" aria-hidden="true" />
					<span>ข้อมูลบริการและหมวดหมู่</span>
				</AppFieldLegend>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="edit-service-name">
						ชื่อรายการบริการ
					</AppFieldLabel>
					<AppInput
						id="edit-service-name"
						value={formState.serviceName}
						onChange={handleServiceNameChange}
						maxLength={SERVICE_NAME_MAX_LENGTH}
						disabled={isFormDisabled}
						autoComplete="off"
					/>
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="edit-service-category">
						หมวดหมู่บริการ (สามารถย้ายหมวดหมู่ได้ที่นี่)
					</AppFieldLabel>
					<Select
						items={categoryOptions}
						value={formState.serviceCategoryId}
						onValueChange={handleCategoryChange}
						disabled={isFormDisabled}
					>
						<AppSelectTrigger id="edit-service-category" className="w-full">
							<SelectValue placeholder="เลือกหมวดหมู่บริการ" />
						</AppSelectTrigger>
						<AppSelectContent>
							<SelectGroup>
								{categoryOptions.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</AppSelectContent>
					</Select>
					{isCategoryMoved && (
						<AppAlert
							alertType="info"
							title="เตรียมย้ายหมวดหมู่บริการ"
							description="บริการนี้จะถูกย้ายไปยังหมวดหมู่ใหม่เมื่อกดบันทึก"
						/>
					)}
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="edit-service-status">
						สถานะบริการ
					</AppFieldLabel>
					<Select
						items={statusOptions}
						value={formState.status}
						onValueChange={handleStatusChange}
						disabled={isFormDisabled}
					>
						<AppSelectTrigger id="edit-service-status" className="w-full">
							<SelectValue placeholder="เลือกสถานะบริการ" />
						</AppSelectTrigger>
						<AppSelectContent>
							<SelectGroup>
								{statusOptions.map((option) => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectGroup>
						</AppSelectContent>
					</Select>
					{activeStatusDescription && (
						<AppFieldDescription className="text-xs leading-relaxed">
							{activeStatusDescription}
						</AppFieldDescription>
					)}
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="edit-service-description">
						คำอธิบายบริการ (ถ้ามี)
					</AppFieldLabel>
					<AppTextarea
						id="edit-service-description"
						value={formState.description}
						onChange={handleDescriptionChange}
						maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
						rows={3}
						disabled={isFormDisabled}
					/>
				</Field>
			</AppFieldSet>

			<AppFieldSet className="gap-4">
				<AppFieldLegend className="flex items-center gap-2">
					<Clock className="size-4" aria-hidden="true" />
					<span>ระยะเวลาและเงื่อนไขการให้บริการ</span>
				</AppFieldLegend>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="edit-service-duration">
						ระยะเวลาบริการมาตรฐาน
					</AppFieldLabel>
					<div className="flex flex-col gap-2">
						<div className="flex flex-wrap gap-2">
							{durationPresets.map((minutes) => {
								const isSelected =
									formState.defaultDurationMinutes === String(minutes);
								return (
									<Button
										key={minutes}
										type="button"
										size="xs"
										variant={isSelected ? "default" : "ghost"}
										className={
											isSelected ? undefined : BUTTON_TRANSLUCENT_HOVER
										}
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
								value={formState.defaultDurationMinutes}
								onChange={handleDurationChange}
								disabled={isFormDisabled}
							/>
							<InputGroupAddon align="inline-end">
								<InputGroupText>นาที</InputGroupText>
							</InputGroupAddon>
						</AppInputGroup>
					</div>
					<AppFieldDescription className="text-xs leading-relaxed">
						เวลารวมต่อ 1 นัดหมาย (รวมเวลาเตรียม/เก็บ): {totalDurationPreview} นาที
					</AppFieldDescription>
				</Field>

				<div className="flex flex-col gap-3 pt-1">
					<Field orientation="horizontal">
						<Checkbox
							id="edit-service-requires-appointment"
							checked={formState.requiresAppointment}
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
							checked={formState.requiresVeterinarian}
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
							checked={formState.isTaxable}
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
								<span>เวลาเตรียม/เก็บห้อง และลำดับแสดงผล</span>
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
							<Field className="gap-2">
								<AppFieldLabel htmlFor="edit-service-pre-buffer">
									เวลาเตรียมห้องก่อนเริ่ม (นาที)
								</AppFieldLabel>
								<AppInput
									id="edit-service-pre-buffer"
									inputMode="numeric"
									value={formState.preBufferMinutes}
									onChange={handlePreBufferChange}
									disabled={isFormDisabled}
								/>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel htmlFor="edit-service-post-buffer">
									เวลาทำความสะอาดหลังจบ (นาที)
								</AppFieldLabel>
								<AppInput
									id="edit-service-post-buffer"
									inputMode="numeric"
									value={formState.postBufferMinutes}
									onChange={handlePostBufferChange}
									disabled={isFormDisabled}
								/>
							</Field>
						</div>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="edit-service-display-order">
								ลำดับแสดงผล
							</AppFieldLabel>
							<AppInput
								id="edit-service-display-order"
								inputMode="numeric"
								value={formState.displayOrder}
								onChange={handleDisplayOrderChange}
								disabled={isFormDisabled}
							/>
						</Field>
					</CollapsibleContent>
				</Collapsible>
			</AppFieldSet>

			{errorMessage && (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถบันทึกการแก้ไขบริการได้"
					description={errorMessage}
				/>
			)}
		</form>
	);
}
