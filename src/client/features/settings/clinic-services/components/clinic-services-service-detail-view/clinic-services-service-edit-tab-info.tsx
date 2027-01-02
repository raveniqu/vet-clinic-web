import { FolderTree, Info, TriangleAlert } from "lucide-react";
import { useClinicServicesServiceEditFormContext } from "#/client/features/settings/clinic-services/contexts/clinic-services-service-edit-form.context";
import {
	AppFieldError,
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
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";
import {
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_NAME_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";

export function ClinicServicesServiceEditTabInfo() {
	const {
		values,
		errors,
		categoryOptions,
		statusOptions,
		activeStatusDescription,
		isCategoryMoved,
		isFormDisabled,
		handleServiceNameChange,
		handleCategoryChange,
		handleDescriptionChange,
		handleStatusChange,
	} = useClinicServicesServiceEditFormContext();

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend className="flex items-center gap-2">
				<FolderTree className="size-4" aria-hidden="true" />
				<span>ข้อมูลบริการและหมวดหมู่</span>
			</AppFieldLegend>

			<Field data-invalid={Boolean(errors.serviceName)} className="gap-2">
				<AppFieldLabel htmlFor="edit-service-name">ชื่อรายการบริการ</AppFieldLabel>
				<AppInput
					id="edit-service-name"
					value={values.serviceName}
					onChange={handleServiceNameChange}
					maxLength={SERVICE_NAME_MAX_LENGTH}
					disabled={isFormDisabled}
					aria-invalid={Boolean(errors.serviceName)}
					autoComplete="off"
				/>
				{errors.serviceName && (
					<AppFieldError>{errors.serviceName}</AppFieldError>
				)}
			</Field>

			<FieldContent className="grid grid-cols-1 gap-x-4 lg:grid-cols-3">
				<Field
					data-invalid={Boolean(errors.serviceCategoryId)}
					className="gap-2 lg:col-span-2"
				>
					<AppFieldLabel htmlFor="edit-service-category">
						<span>หมวดหมู่บริการ</span>
						{isCategoryMoved ? (
							<Tooltip>
								<TooltipTrigger>
									<TriangleAlert className="size-4 shrink-0 stroke-warning" />
								</TooltipTrigger>
								<TooltipContent>
									บริการนี้จะถูกย้ายไปยังหมวดหมู่ใหม่เมื่อกดบันทึก
								</TooltipContent>
							</Tooltip>
						) : null}
					</AppFieldLabel>
					<Select
						items={categoryOptions}
						value={values.serviceCategoryId}
						onValueChange={handleCategoryChange}
						disabled={isFormDisabled}
					>
						<AppSelectTrigger
							id="edit-service-category"
							aria-invalid={Boolean(errors.serviceCategoryId)}
							className="w-full"
						>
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
					{errors.serviceCategoryId && (
						<AppFieldError>{errors.serviceCategoryId}</AppFieldError>
					)}
				</Field>

				<Field data-invalid={Boolean(errors.status)} className="gap-2">
					<AppFieldLabel htmlFor="edit-service-status">
						<span>สถานะบริการ</span>
						{activeStatusDescription && (
							<Tooltip>
								<TooltipTrigger>
									<Info className="size-4 shrink-0 stroke-muted-foreground" />
								</TooltipTrigger>
								<TooltipContent className="leading-relaxed">
									{activeStatusDescription}
								</TooltipContent>
							</Tooltip>
						)}
					</AppFieldLabel>
					<Select
						items={statusOptions}
						value={values.status}
						onValueChange={handleStatusChange}
						disabled={isFormDisabled}
					>
						<AppSelectTrigger
							id="edit-service-status"
							aria-invalid={Boolean(errors.status)}
							className="w-full"
						>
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

					{errors.status && <AppFieldError>{errors.status}</AppFieldError>}
				</Field>
			</FieldContent>

			<Field data-invalid={Boolean(errors.description)} className="gap-2">
				<AppFieldLabel htmlFor="edit-service-description">
					คำอธิบายบริการ (ถ้ามี)
				</AppFieldLabel>
				<AppTextarea
					id="edit-service-description"
					value={values.description}
					onChange={handleDescriptionChange}
					maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
					rows={3}
					disabled={isFormDisabled}
					aria-invalid={Boolean(errors.description)}
				/>
				{errors.description && (
					<AppFieldError>{errors.description}</AppFieldError>
				)}
			</Field>
		</AppFieldSet>
	);
}
