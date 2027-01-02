import { FolderOpenDot, FolderPlus, Loader2, Save } from "lucide-react";
import { useClinicServicesCategoryFormDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-form-dialog";
import { AppAlert } from "#/client/shared/components/app-alert";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import { Field, FieldGroup } from "#/client/shared/shadcn/components/ui/field";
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

export function ClinicServicesCategoryFormDialog() {
	const {
		formId,
		isOpen,
		isEditMode,
		isStandardRoot,
		titleText,
		descriptionText,
		submitLabel,
		errorTitle,
		formState,
		standardRootOptions,
		errorMessage,
		errorField,
		isPending,
		isSubmitDisabled,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleOpenChange,
		handleClose,
		handleSubmit,
	} = useClinicServicesCategoryFormDialog();

	const showParentField = !(isEditMode && isStandardRoot);

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader className="gap-2">
					<DialogTitle className="flex flex-wrap items-center gap-2 leading-snug">
						{isEditMode ? (
							<FolderOpenDot
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
						) : (
							<FolderPlus
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
						)}
						<span>{titleText}</span>
						{isEditMode && isStandardRoot && (
							<InfoBadge>หมวดมาตรฐานระบบ</InfoBadge>
						)}
					</DialogTitle>
					<DialogDescription className="text-sm leading-relaxed">
						{descriptionText}
					</DialogDescription>
				</DialogHeader>

				<form
					id={formId}
					onSubmit={handleSubmit}
					className="flex max-h-[68vh] flex-col gap-4 overflow-y-auto overscroll-contain p-1"
				>
					<FieldGroup className="gap-4">
						<Field
							className="gap-2"
							data-invalid={errorField === "categoryName" || undefined}
						>
							<AppFieldLabel htmlFor="category-dialog-name">
								<span>ชื่อหมวดหมู่บริการ</span>
								<span className="font-bold text-destructive" aria-hidden="true">
									*
								</span>
							</AppFieldLabel>
							<AppInput
								id="category-dialog-name"
								autoFocus
								value={formState.categoryName}
								onChange={handleCategoryNameChange}
								maxLength={SERVICE_CATEGORY_NAME_MAX_LENGTH}
								disabled={isPending}
								autoComplete="off"
								aria-invalid={errorField === "categoryName" || undefined}
								placeholder="เช่น ตรวจสุขภาพประจำปีสุนัข"
							/>
							<AppFieldDescription className="text-xs leading-relaxed">
								ตั้งชื่อให้สื่อถึงกลุ่มบริการชัดเจน สูงสุด {SERVICE_CATEGORY_NAME_MAX_LENGTH}{" "}
								ตัวอักษร
							</AppFieldDescription>
						</Field>

						{showParentField && (
							<Field
								className="gap-2"
								data-invalid={errorField === "parentCategoryId" || undefined}
							>
								<AppFieldLabel htmlFor="category-dialog-parent">
									<span>สังกัดภายใต้หมวดมาตรฐาน</span>
									<span
										className="font-bold text-destructive"
										aria-hidden="true"
									>
										*
									</span>
								</AppFieldLabel>
								<Select
									items={standardRootOptions}
									value={formState.parentCategoryId}
									onValueChange={handleParentCategoryChange}
									disabled={isPending}
								>
									<AppSelectTrigger
										id="category-dialog-parent"
										className="w-full"
										aria-invalid={
											errorField === "parentCategoryId" || undefined
										}
									>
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

						<Field
							className="gap-2"
							data-invalid={errorField === "description" || undefined}
						>
							<AppFieldLabel htmlFor="category-dialog-description">
								คำอธิบายเพิ่มเติม (ถ้ามี)
							</AppFieldLabel>
							<AppTextarea
								id="category-dialog-description"
								value={formState.description}
								onChange={handleDescriptionChange}
								maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
								rows={3}
								disabled={isPending}
								aria-invalid={errorField === "description" || undefined}
								placeholder="อธิบายขอบเขตบริการในหมวดหมู่นี้..."
							/>
						</Field>
					</FieldGroup>

					{errorMessage && (
						<AppAlert
							alertType="negative"
							title={errorTitle}
							description={errorMessage}
						/>
					)}
				</form>

				<DialogFooter className="flex-row flex-wrap items-center justify-between gap-2 sm:justify-between">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isPending}
						onClick={handleClose}
					>
						ยกเลิก
					</Button>
					<Button
						type="submit"
						form={formId}
						size="sm"
						disabled={isSubmitDisabled}
					>
						{isPending ? (
							<Loader2
								className="animate-spin"
								data-icon="inline-start"
								aria-hidden="true"
							/>
						) : (
							<Save data-icon="inline-start" aria-hidden="true" />
						)}
						<span>{submitLabel}</span>
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
