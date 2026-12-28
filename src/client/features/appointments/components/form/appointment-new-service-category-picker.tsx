import {
	ArrowLeft,
	Check,
	ChevronsUpDown,
	FolderPlus,
	Layers,
	Plus,
	Search,
	X,
} from "lucide-react";
import { useAppointmentNewServiceCategoryPicker } from "#/client/features/appointments/hooks/appointment/use-appointment-new-service-category-picker";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function AppointmentNewServiceCategoryPicker() {
	const {
		hasDraft,
		isOpen,
		setIsOpen,
		isCreateMode,
		searchInputRef,
		searchQuery,
		handleSearchChange,
		handleClearSearch,
		handleSearchKeyDown,
		selectedCategoryId,
		selectedCategory,
		totalActiveServiceCount,
		filteredCategoryOptions,
		isQuickAddCategoryVisible,
		isQuickAddCategoryEnabled,
		quickAddDisabledTooltip,
		selectCategoryFilter,
		openCreateCategoryForm,
		cancelCreateCategoryForm,
		newCategoryName,
		setNewCategoryName,
		newCategoryAppointmentType,
		handleNewCategoryAppointmentTypeChange,
		appointmentTypeParentChoices,
		inlineCategoryError,
		isSubmittingCategory,
		handleSubmitCreateCategory,
	} = useAppointmentNewServiceCategoryPicker();

	if (!hasDraft) return null;

	return (
		<Field className="min-w-0 gap-2">
			<AppFieldLabel htmlFor="appointment-new-category-picker">
				หมวดบริการ
			</AppFieldLabel>

			<Popover open={isOpen} onOpenChange={setIsOpen}>
				<AppPopoverTrigger
					render={
						<Button
							id="appointment-new-category-picker"
							type="button"
							variant="outline"
							className="h-auto min-h-10 w-full min-w-0 justify-between gap-2 overflow-hidden px-4 py-2 text-sm font-medium"
						/>
					}
				>
					<span className="flex min-w-0 items-center gap-2">
						<Layers
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						/>
						<span className="truncate">
							{selectedCategory ? selectedCategory.categoryName : "ทุกหมวดบริการ"}
						</span>
					</span>
					<ChevronsUpDown
						className="size-4 shrink-0 text-muted-foreground"
						aria-hidden="true"
					/>
				</AppPopoverTrigger>

				<AppPopoverContent
					className="w-80 max-w-[calc(100vw-2rem)] p-0"
					align="start"
				>
					{isCreateMode ? (
						<div className="flex flex-col gap-3 p-4">
							<div className="flex items-center justify-between gap-2">
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={cancelCreateCategoryForm}
								>
									<ArrowLeft aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
								<span className="text-sm font-semibold text-foreground">
									เพิ่มหมวดบริการใหม่
								</span>
							</div>

							<Separator />

							<Field className="gap-2">
								<AppFieldLabel htmlFor="new-category-name-input">
									ชื่อหมวดบริการ <span className="text-destructive">*</span>
								</AppFieldLabel>
								<AppInput
									id="new-category-name-input"
									value={newCategoryName}
									onChange={(e) => setNewCategoryName(e.target.value)}
									placeholder="เช่น คลินิกเฉพาะทางตา"
								/>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel htmlFor="new-category-parent-type">
									กลุ่มประเภทหลักบนปฏิทิน
								</AppFieldLabel>
								<Select
									items={appointmentTypeParentChoices}
									value={newCategoryAppointmentType}
									onValueChange={handleNewCategoryAppointmentTypeChange}
								>
									<AppSelectTrigger
										id="new-category-parent-type"
										className="w-full"
									>
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent>
										<SelectGroup>
											{appointmentTypeParentChoices.map((choice) => (
												<SelectItem key={choice.value} value={choice.value}>
													{choice.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
							</Field>

							{inlineCategoryError ? (
								<AppAlert alertType="negative" title={inlineCategoryError} />
							) : null}

							<div className="flex justify-end gap-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={cancelCreateCategoryForm}
								>
									ยกเลิก
								</Button>
								<Button
									type="button"
									size="sm"
									disabled={isSubmittingCategory}
									onClick={() => void handleSubmitCreateCategory()}
								>
									<FolderPlus aria-hidden="true" />
									<span>
										{isSubmittingCategory ? "กำลังบันทึก..." : "บันทึกหมวดหมู่"}
									</span>
								</Button>
							</div>
						</div>
					) : (
						<div className="flex flex-col">
							<div className="p-2">
								<AppInputGroup>
									<InputGroupAddon>
										<Search aria-hidden="true" />
									</InputGroupAddon>
									<AppInputGroupInput
										ref={searchInputRef}
										value={searchQuery}
										onChange={handleSearchChange}
										onKeyDown={handleSearchKeyDown}
										placeholder="ค้นหาหมวดบริการ..."
									/>
									{searchQuery ? (
										<InputGroupAddon align="inline-end">
											<Button
												type="button"
												variant="ghost"
												size="icon-xs"
												aria-label="ล้างคำค้น"
												onClick={handleClearSearch}
											>
												<X aria-hidden="true" />
											</Button>
										</InputGroupAddon>
									) : null}
								</AppInputGroup>
							</div>

							<Separator />

							<div className="flex max-h-60 flex-col gap-1 overflow-y-auto p-2">
								<Button
									type="button"
									variant={selectedCategoryId === "ALL" ? "secondary" : "ghost"}
									size="sm"
									className="justify-between font-normal"
									onClick={() => selectCategoryFilter("ALL")}
								>
									<span className="flex items-center gap-2 truncate">
										<Check
											className={
												selectedCategoryId === "ALL"
													? "size-4 opacity-100"
													: "size-4 opacity-0"
											}
											aria-hidden="true"
										/>
										<span>ทุกหมวดบริการ</span>
									</span>
									<Badge variant="outline" className="tabular-nums">
										{totalActiveServiceCount}
									</Badge>
								</Button>

								{filteredCategoryOptions.length === 0 ? (
									<p className="px-2 py-4 text-center text-xs text-muted-foreground">
										ไม่พบหมวดบริการที่ค้นหา
									</p>
								) : (
									filteredCategoryOptions.map((opt) => (
										<Button
											key={opt.category.serviceCategoryId}
											type="button"
											variant={opt.isSelected ? "secondary" : "ghost"}
											size="sm"
											className="justify-between font-normal"
											onClick={() =>
												selectCategoryFilter(opt.category.serviceCategoryId)
											}
										>
											<span className="flex min-w-0 items-center gap-2">
												<Check
													className={
														opt.isSelected
															? "size-4 shrink-0 opacity-100"
															: "size-4 shrink-0 opacity-0"
													}
													aria-hidden="true"
												/>
												<span className="truncate">
													{opt.category.categoryName}
												</span>
											</span>
											<Badge
												variant="outline"
												className="shrink-0 tabular-nums"
											>
												{opt.serviceCount}
											</Badge>
										</Button>
									))
								)}
							</div>

							{isQuickAddCategoryVisible ? (
								<>
									<Separator />
									<div className="p-2">
										{isQuickAddCategoryEnabled ? (
											<Button
												type="button"
												variant="ghost"
												size="sm"
												className="w-full justify-start text-primary"
												onClick={openCreateCategoryForm}
											>
												<Plus aria-hidden="true" />
												<span>
													{searchQuery.trim()
														? `เพิ่มหมวดหมู่ "${searchQuery.trim()}"`
														: "เพิ่มหมวดบริการใหม่"}
												</span>
											</Button>
										) : (
											<Tooltip>
												<TooltipTrigger
													render={
														<Button
															type="button"
															variant="ghost"
															size="sm"
															aria-disabled="true"
															className="w-full cursor-not-allowed justify-start text-muted-foreground opacity-50 hover:bg-transparent active:translate-y-0"
														>
															<Plus aria-hidden="true" />
															<span>
																{searchQuery.trim()
																	? `เพิ่มหมวดหมู่ "${searchQuery.trim()}"`
																	: "เพิ่มหมวดบริการใหม่"}
															</span>
														</Button>
													}
												/>
												<TooltipContent>
													{quickAddDisabledTooltip}
												</TooltipContent>
											</Tooltip>
										)}
									</div>
								</>
							) : null}
						</div>
					)}
				</AppPopoverContent>
			</Popover>
			<AppFieldDescription>
				{isQuickAddCategoryEnabled
					? "กรองรายการบริการตามหมวดหมู่หรือเพิ่มหมวดหมู่ใหม่ได้ทันที"
					: "กรองรายการบริการตามหมวดหมู่ (การเพิ่มหมวดใหม่ถาวรรอเชื่อม Domain 00)"}
			</AppFieldDescription>
		</Field>
	);
}
