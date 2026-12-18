import { ChevronDown, Clock, FolderTree } from "lucide-react";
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
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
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
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_NAME_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesFieldCatalog } from "../hooks/use-clinic-services-field-catalog";

export function ClinicServicesFieldCatalog() {
	const {
		values,
		errors,
		isSubmitting,
		isAdvancedOpen,
		setIsAdvancedOpen,
		durationPresets,
		totalDurationPreview,
		vatStatusHint,
		handleServiceNameChange,
		handleDescriptionChange,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleDisplayOrderChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
	} = useClinicServicesFieldCatalog();

	return (
		<AppFieldSet>
			<AppFieldLegend className="flex items-center gap-2">
				<FolderTree className="size-4" />
				<span>ขั้นตอนที่ 2: ข้อมูลรายการบริการ</span>
			</AppFieldLegend>

			<div className="flex flex-col gap-4">
				<Field data-invalid={Boolean(errors.serviceName)} className="gap-2">
					<AppFieldLabel htmlFor="create-service-name">
						<span>ชื่อรายการบริการ</span>
						<span className="font-bold text-destructive" aria-hidden="true">
							*
						</span>
					</AppFieldLabel>
					<AppInput
						id="create-service-name"
						value={values.serviceName}
						onChange={handleServiceNameChange}
						maxLength={SERVICE_NAME_MAX_LENGTH}
						disabled={isSubmitting}
						aria-invalid={Boolean(errors.serviceName)}
						autoComplete="off"
						placeholder="เช่น ตรวจร่างกายทั่วไปและให้คำปรึกษา"
					/>
					{errors.serviceName && (
						<AppFieldError>{errors.serviceName}</AppFieldError>
					)}
				</Field>

				<Field data-invalid={Boolean(errors.description)} className="gap-2">
					<AppFieldLabel htmlFor="create-service-description">
						คำอธิบายบริการ (ถ้ามี)
					</AppFieldLabel>
					<AppTextarea
						id="create-service-description"
						value={values.description}
						onChange={handleDescriptionChange}
						maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
						rows={3}
						disabled={isSubmitting}
						aria-invalid={Boolean(errors.description)}
						placeholder="รายละเอียดขอบเขตการตรวจหรือการเตรียมตัวก่อนรับบริการ..."
					/>
					{errors.description && (
						<AppFieldError>{errors.description}</AppFieldError>
					)}
				</Field>

				<Field>
					<AppFieldLabel htmlFor="create-service-duration">
						ระยะเวลาบริการมาตรฐาน
					</AppFieldLabel>
					<div className="flex flex-col gap-2">
						<div className="flex flex-wrap gap-2">
							{durationPresets.map((minutes) => {
								const isSelected =
									values.defaultDurationMinutes === String(minutes);
								return (
									<Button
										key={minutes}
										type="button"
										size="xs"
										variant={isSelected ? "default" : "ghost"}
										className={
											isSelected ? undefined : BUTTON_TRANSLUCENT_HOVER
										}
										disabled={isSubmitting}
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
									<Clock className="size-4" />
								</InputGroupText>
							</InputGroupAddon>
							<AppInputGroupInput
								id="create-service-duration"
								inputMode="numeric"
								value={values.defaultDurationMinutes}
								onChange={handleDurationChange}
								disabled={isSubmitting}
								placeholder="30"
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
							id="create-service-requires-appointment"
							checked={values.requiresAppointment}
							onCheckedChange={handleRequiresAppointmentChange}
							disabled={isSubmitting}
						/>
						<FieldContent className="gap-1">
							<FieldLabel
								htmlFor="create-service-requires-appointment"
								className="cursor-pointer text-sm leading-snug font-medium"
							>
								ต้องทำการนัดหมายล่วงหน้า
							</FieldLabel>
							<AppFieldDescription className="text-xs leading-relaxed">
								ใช้แสดงเป็นตัวเลือกเมื่อสร้างคิวนัดหมายในปฏิทินคลินิก
							</AppFieldDescription>
						</FieldContent>
					</Field>

					<Field orientation="horizontal">
						<Checkbox
							id="create-service-requires-vet"
							checked={values.requiresVeterinarian}
							onCheckedChange={handleRequiresVeterinarianChange}
							disabled={isSubmitting}
						/>
						<FieldContent className="gap-1">
							<FieldLabel
								htmlFor="create-service-requires-vet"
								className="cursor-pointer text-sm leading-snug font-medium"
							>
								ต้องระบุสัตวแพทย์ผู้ดูแล
							</FieldLabel>
							<AppFieldDescription className="text-xs leading-relaxed">
								บังคับมอบหมายสัตวแพทย์ผู้รับผิดชอบเมื่อให้บริการนี้
							</AppFieldDescription>
						</FieldContent>
					</Field>

					<Field orientation="horizontal">
						<Checkbox
							id="create-service-is-taxable"
							checked={values.isTaxable}
							onCheckedChange={handleIsTaxableChange}
							disabled={isSubmitting}
						/>
						<FieldContent className="gap-1">
							<FieldLabel
								htmlFor="create-service-is-taxable"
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
								<span>ตั้งค่าเวลาเตรียม/เก็บห้อง และลำดับแสดงผล</span>
								<ChevronDown
									data-icon="inline-end"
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
								<AppFieldLabel htmlFor="create-service-pre-buffer">
									เวลาเตรียมห้องก่อนเริ่ม (นาที)
								</AppFieldLabel>
								<AppInput
									id="create-service-pre-buffer"
									inputMode="numeric"
									value={values.preBufferMinutes}
									onChange={handlePreBufferChange}
									disabled={isSubmitting}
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
								<AppFieldLabel htmlFor="create-service-post-buffer">
									เวลาทำความสะอาดหลังจบ (นาที)
								</AppFieldLabel>
								<AppInput
									id="create-service-post-buffer"
									inputMode="numeric"
									value={values.postBufferMinutes}
									onChange={handlePostBufferChange}
									disabled={isSubmitting}
									aria-invalid={Boolean(errors.postBufferMinutes)}
								/>
								{errors.postBufferMinutes && (
									<AppFieldError>{errors.postBufferMinutes}</AppFieldError>
								)}
							</Field>
						</div>

						<Field
							data-invalid={Boolean(errors.displayOrder)}
							className="gap-2"
						>
							<AppFieldLabel htmlFor="create-service-display-order">
								ลำดับการแสดงผลในหมวดหมู่ (ถ้าไม่ระบุระบบจะต่อท้ายอัตโนมัติ)
							</AppFieldLabel>
							<AppInput
								id="create-service-display-order"
								inputMode="numeric"
								value={values.displayOrder}
								onChange={handleDisplayOrderChange}
								disabled={isSubmitting}
								aria-invalid={Boolean(errors.displayOrder)}
								placeholder="เช่น 10, 20, 30..."
							/>
							{errors.displayOrder && (
								<AppFieldError>{errors.displayOrder}</AppFieldError>
							)}
						</Field>
					</CollapsibleContent>
				</Collapsible>
			</div>
		</AppFieldSet>
	);
}
