import { AlertCircle, FolderOpenDot, Loader2, Save, X } from "lucide-react";
import { useClinicServicesCategoryHeaderEdit } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-header-edit";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import {
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSheetTitle } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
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
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";

export function ClinicServicesDetailSheetHeaderCategoryEdit() {
	const {
		formId,
		category,
		isStandardRoot,
		formState,
		standardRootOptions,
		errorMessage,
		isDirty,
		isPending,
		handleCategoryNameChange,
		handleParentCategoryChange,
		handleDescriptionChange,
		handleEditKeyDown,
		handleSubmit,
		handleCancelEdit,
	} = useClinicServicesCategoryHeaderEdit();

	const titleText = category
		? `แก้ไขหมวด "${category.categoryName}"`
		: "แก้ไขหมวดหมู่บริการ";

	return (
		<form
			id={formId}
			onSubmit={handleSubmit}
			className="flex items-start justify-between gap-4"
		>
			<div className="flex min-w-0 flex-1 flex-col gap-2">
				<AppSheetTitle className="sr-only" icon={FolderOpenDot}>
					{titleText}
					{isStandardRoot && <InfoBadge>หมวดมาตรฐานระบบ</InfoBadge>}
				</AppSheetTitle>

				<div className="flex flex-wrap items-center gap-2">
					<FolderOpenDot
						className="size-5 shrink-0 stroke-primary"
						aria-hidden="true"
					/>
					<AppInput
						autoFocus
						value={formState.categoryName}
						onChange={handleCategoryNameChange}
						onKeyDown={handleEditKeyDown}
						maxLength={SERVICE_CATEGORY_NAME_MAX_LENGTH}
						disabled={isPending}
						autoComplete="off"
						aria-label="ชื่อหมวดหมู่บริการ"
						aria-invalid={Boolean(errorMessage)}
						placeholder="ชื่อหมวดหมู่บริการ"
						className="min-w-40 flex-1 font-heading text-base font-medium sm:text-lg"
					/>
				</div>

				<AppTextarea
					value={formState.description}
					onChange={handleDescriptionChange}
					onKeyDown={handleEditKeyDown}
					maxLength={SERVICE_DESCRIPTION_MAX_LENGTH}
					rows={2}
					disabled={isPending}
					aria-label="คำอธิบายหมวดหมู่"
					placeholder="เพิ่มคำอธิบายหมวดหมู่..."
					className="text-sm leading-relaxed"
				/>

				{!isStandardRoot && (
					<Select
						items={standardRootOptions}
						value={formState.parentCategoryId}
						onValueChange={handleParentCategoryChange}
						disabled={isPending}
					>
						<AppSelectTrigger
							aria-label="สังกัดภายใต้หมวดมาตรฐาน"
							className="w-full sm:w-auto sm:min-w-60"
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
				)}

				{errorMessage && (
					<p
						role="alert"
						className="flex items-center gap-1 text-xs leading-relaxed text-destructive"
					>
						<AlertCircle className="size-4 shrink-0" aria-hidden="true" />
						<span>{errorMessage}</span>
					</p>
				)}
			</div>

			<div className="flex shrink-0 items-center gap-2">
				<Tooltip>
					<TooltipTrigger render={<span className="inline-flex" />}>
						<Button
							type="submit"
							size="icon-sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_IDLE}
							disabled={!isDirty || isPending}
							aria-label="บันทึกการเปลี่ยนแปลง"
						>
							{isPending ? (
								<Loader2 className="animate-spin" aria-hidden="true" />
							) : (
								<Save aria-hidden="true" />
							)}
						</Button>
					</TooltipTrigger>
					<TooltipContent>บันทึกการเปลี่ยนแปลง</TooltipContent>
				</Tooltip>

				<Tooltip>
					<TooltipTrigger
						render={
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								disabled={isPending}
								aria-label="ยกเลิกการแก้ไข"
								onClick={handleCancelEdit}
								className={BUTTON_TRANSLUCENT_HOVER}
							/>
						}
					>
						<X aria-hidden="true" />
					</TooltipTrigger>
					<TooltipContent>ยกเลิกการแก้ไข</TooltipContent>
				</Tooltip>
			</div>
		</form>
	);
}
