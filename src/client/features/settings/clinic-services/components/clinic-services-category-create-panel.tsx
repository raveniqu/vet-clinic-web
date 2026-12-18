import { FolderPlus } from "lucide-react";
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
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import {
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesCategoryCreatePanel } from "../hooks/use-clinic-services-category-create-panel";

export function ClinicServicesCategoryCreatePanel() {
	const {
		formId,
		categoryName,
		parentCategoryId,
		description,
		standardRootOptions,
		errorMessage,
		isPending,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleSubmitCreate,
	} = useClinicServicesCategoryCreatePanel();

	return (
		<form
			id={formId}
			onSubmit={handleSubmitCreate}
			className="flex flex-col gap-4"
		>
			<AppFieldSet className="gap-4">
				<AppFieldLegend className="flex items-center gap-2">
					<FolderPlus className="size-4" aria-hidden="true" />
					<span>สร้างหมวดหมู่บริการใหม่ (หมวดย่อย)</span>
				</AppFieldLegend>

				<p className="text-sm leading-relaxed text-muted-foreground">
					หมวดหมู่ใหม่จะถูกสร้างเป็นหมวดย่อยภายใต้ 1 ใน 11 หมวดมาตรฐานคลินิก
					และเลือกใช้งานให้อัตโนมัติทันทีหลังบันทึก
				</p>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="in-place-cat-name">
						ชื่อหมวดหมู่บริการ
					</AppFieldLabel>
					<AppInput
						id="in-place-cat-name"
						value={categoryName}
						onChange={handleCategoryNameChange}
						maxLength={SERVICE_CATEGORY_NAME_MAX_LENGTH}
						disabled={isPending}
						autoComplete="off"
						placeholder="เช่น ตรวจสุขภาพประจำปีสุนัข"
					/>
					<AppFieldDescription className="text-xs leading-relaxed">
						ตั้งชื่อให้สื่อถึงกลุ่มบริการชัดเจน สูงสุด {SERVICE_CATEGORY_NAME_MAX_LENGTH}{" "}
						ตัวอักษร
					</AppFieldDescription>
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="in-place-cat-parent">
						สังกัดภายใต้หมวดมาตรฐาน
					</AppFieldLabel>
					<Select
						items={standardRootOptions}
						value={parentCategoryId}
						onValueChange={handleParentCategoryChange}
						disabled={isPending}
					>
						<AppSelectTrigger id="in-place-cat-parent" className="w-full">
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

				<Field className="gap-2">
					<AppFieldLabel htmlFor="in-place-cat-description">
						คำอธิบายเพิ่มเติม (ถ้ามี)
					</AppFieldLabel>
					<AppTextarea
						id="in-place-cat-description"
						value={description}
						onChange={handleDescriptionChange}
						maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
						rows={3}
						disabled={isPending}
						placeholder="อธิบายขอบเขตบริการในหมวดหมู่นี้..."
					/>
				</Field>
			</AppFieldSet>

			{errorMessage && (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถสร้างหมวดหมู่ได้"
					description={errorMessage}
				/>
			)}
		</form>
	);
}
