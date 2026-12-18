import { FolderOpenDot } from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import {
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesCategoryFormView } from "../hooks/use-clinic-services-category-form-view";

export function ClinicServicesCategoryFormView() {
	const {
		formId,
		isEdit,
		isStandardRoot,
		formState,
		standardRootOptions,
		statusOptions,
		errorMessage,
		isFormDisabled,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleDisplayOrderChange,
		handleStatusChange,
		handleSubmit,
	} = useClinicServicesCategoryFormView();

	return (
		<form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-6">
			{isStandardRoot && (
				<AppAlert
					alertType="info"
					title="หมวดหมู่หลักมาตรฐานคลินิก"
					description="หมวดหลักมาตรฐานระบบทั้ง 11 หมวดจะคงสถานะเปิดใช้งานและระดับหมวดหลักไว้เสมอ คุณสามารถแก้ไขชื่อแสดงผล คำอธิบาย และลำดับการเรียงได้"
				/>
			)}

			<AppFieldSet className="gap-4">
				<AppFieldLegend className="flex items-center gap-2">
					<FolderOpenDot className="size-4" aria-hidden="true" />
					<span>ข้อมูลหมวดหมู่บริการ</span>
				</AppFieldLegend>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="detail-category-name">
						ชื่อหมวดหมู่บริการ
					</AppFieldLabel>
					<AppInput
						id="detail-category-name"
						value={formState.categoryName}
						onChange={handleCategoryNameChange}
						maxLength={SERVICE_CATEGORY_NAME_MAX_LENGTH}
						disabled={isFormDisabled}
						autoComplete="off"
					/>
					<AppFieldDescription className="text-xs leading-relaxed">
						สูงสุด {SERVICE_CATEGORY_NAME_MAX_LENGTH} ตัวอักษร
					</AppFieldDescription>
				</Field>

				{isEdit && !isStandardRoot && (
					<Field className="gap-2">
						<AppFieldLabel htmlFor="detail-category-parent">
							สังกัดภายใต้หมวดมาตรฐาน
						</AppFieldLabel>
						<Select
							items={standardRootOptions}
							value={formState.parentCategoryId}
							onValueChange={handleParentCategoryChange}
							disabled={isFormDisabled}
						>
							<AppSelectTrigger id="detail-category-parent" className="w-full">
								<SelectValue placeholder="เลือกหมวดหลักมาตรฐาน" />
							</AppSelectTrigger>
							<AppSelectContent>
								<SelectGroup>
									{standardRootOptions.map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectGroup>
							</AppSelectContent>
						</Select>
					</Field>
				)}

				<Field className="gap-2">
					<AppFieldLabel htmlFor="detail-category-description">
						คำอธิบายหมวดหมู่ (ถ้ามี)
					</AppFieldLabel>
					<AppTextarea
						id="detail-category-description"
						value={formState.description}
						onChange={handleDescriptionChange}
						maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
						rows={3}
						disabled={isFormDisabled}
						placeholder="อธิบายประเภทบริการในหมวดนี้..."
					/>
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="detail-category-order">
						ลำดับแสดงผล
					</AppFieldLabel>
					<AppInput
						id="detail-category-order"
						inputMode="numeric"
						value={formState.displayOrder}
						onChange={handleDisplayOrderChange}
						disabled={isFormDisabled}
					/>
					<AppFieldDescription className="text-xs leading-relaxed">
						ตัวเลขน้อยกว่าจะแสดงอยู่ด้านบน (0 – 32,767)
					</AppFieldDescription>
				</Field>

				{isEdit && !isStandardRoot && (
					<Field className="gap-2">
						<AppFieldLabel>สถานะหมวดหมู่</AppFieldLabel>
						<ToggleGroup
							multiple={false}
							value={[formState.status]}
							onValueChange={handleStatusChange}
							disabled={isFormDisabled}
						>
							{statusOptions.map((opt) => (
								<AppToggleGroupItem key={opt.value} value={opt.value}>
									{opt.label}
								</AppToggleGroupItem>
							))}
						</ToggleGroup>
					</Field>
				)}
			</AppFieldSet>

			{errorMessage && (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถบันทึกหมวดหมู่ได้"
					description={errorMessage}
				/>
			)}
		</form>
	);
}
