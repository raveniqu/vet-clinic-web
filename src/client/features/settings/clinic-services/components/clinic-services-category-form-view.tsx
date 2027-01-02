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
import { Field } from "#/client/shared/shadcn/components/ui/field";
import {
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesCategoryFormView } from "../hooks/use-clinic-services-category-form-view";

export function ClinicServicesCategoryFormView() {
	const {
		formId,
		formState,
		errorMessage,
		isPending,
		handleCategoryNameChange,
		handleDescriptionChange,
		handleSubmit,
	} = useClinicServicesCategoryFormView();

	return (
		<form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-6">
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
						disabled={isPending}
						autoComplete="off"
					/>
					<AppFieldDescription className="text-xs leading-relaxed">
						สูงสุด {SERVICE_CATEGORY_NAME_MAX_LENGTH} ตัวอักษร
					</AppFieldDescription>
				</Field>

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
						disabled={isPending}
						placeholder="อธิบายประเภทบริการในหมวดนี้..."
					/>
				</Field>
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
