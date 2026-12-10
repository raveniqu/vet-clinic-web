import { cn } from "cn";
import {
	AlertTriangle,
	ArrowLeft,
	Check,
	ChevronsUpDown,
	FolderPlus,
	Layers,
	Plus,
	Search,
	X,
} from "lucide-react";
import { useBookingServiceCategoryPicker } from "#/client/features/appointments-old/hooks/use-booking-service-category-picker";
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
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function BookingServiceCategoryPicker() {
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
		selectCategoryFilter,
		openCreateCategoryForm,
		cancelCreateCategoryForm,
		newCategoryName,
		setNewCategoryName,
		newCategoryAppointmentType,
		setNewCategoryAppointmentType,
		appointmentTypeParentChoices,
		inlineCategoryError,
		isSubmittingCategory,
		handleSubmitCreateCategory,
	} = useBookingServiceCategoryPicker();

	if (!hasDraft) return null;

	return (
		<Field className="gap-2">
			<AppFieldLabel htmlFor="booking-category-picker-trigger">
				หมวดบริการ
			</AppFieldLabel>

			<Popover open={isOpen} onOpenChange={setIsOpen}>
				<AppPopoverTrigger
					render={
						<Button
							id="booking-category-picker-trigger"
							type="button"
							variant="outline"
							className="h-auto min-h-10 w-full justify-between gap-2 px-4 py-2 text-sm font-medium"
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
					align="start"
					className="w-(--anchor-width) min-w-72 p-0"
				>
					{!isCreateMode ? (
						<div className="flex flex-col gap-2 p-2">
							<AppInputGroup>
								<InputGroupAddon>
									<Search className="size-4" aria-hidden="true" />
								</InputGroupAddon>
								<AppInputGroupInput
									ref={searchInputRef}
									value={searchQuery}
									onChange={handleSearchChange}
									onKeyDown={handleSearchKeyDown}
									placeholder="ค้นหาหมวดบริการ..."
									className="text-sm"
								/>
								{searchQuery.length > 0 ? (
									<InputGroupAddon align="inline-end">
										<Button
											type="button"
											variant="ghost"
											size="icon-sm"
											onClick={handleClearSearch}
											aria-label="ล้างคำค้นหาหมวดบริการ"
										>
											<X className="size-4" aria-hidden="true" />
										</Button>
									</InputGroupAddon>
								) : null}
							</AppInputGroup>

							<div className="flex max-h-64 flex-col gap-2 overflow-y-auto py-2">
								<Button
									type="button"
									variant={selectedCategoryId === "ALL" ? "secondary" : "ghost"}
									onClick={() => selectCategoryFilter("ALL")}
									className="h-auto min-h-10 w-full justify-between gap-2 px-4 py-2 text-sm font-medium"
								>
									<span className="truncate">ทุกหมวดบริการ</span>
									<span className="flex shrink-0 items-center gap-2">
										<Badge variant="outline" className="text-xs">
											{totalActiveServiceCount}
										</Badge>
										{selectedCategoryId === "ALL" ? (
											<Check
												className="size-4 text-primary"
												aria-hidden="true"
											/>
										) : null}
									</span>
								</Button>

								<Separator />

								{filteredCategoryOptions.length === 0 ? (
									<p className="px-4 py-4 text-center text-sm text-muted-foreground">
										ไม่พบหมวดบริการที่ตรงกับคำค้นหา
									</p>
								) : (
									filteredCategoryOptions.map((opt) => (
										<Button
											key={opt.category.serviceCategoryId}
											type="button"
											variant={opt.isSelected ? "secondary" : "ghost"}
											onClick={() =>
												selectCategoryFilter(opt.category.serviceCategoryId)
											}
											className="h-auto min-h-10 w-full justify-between gap-2 px-4 py-2 text-sm font-normal"
										>
											<span className="flex min-w-0 items-center gap-2">
												<span className="truncate font-medium">
													{opt.category.categoryName}
												</span>
												{opt.isMatchingCurrentType ? (
													<Badge variant="secondary" className="text-xs">
														แนะนำ
													</Badge>
												) : null}
											</span>
											<span className="flex shrink-0 items-center gap-2">
												<Badge variant="outline" className="text-xs">
													{opt.serviceCount}
												</Badge>
												{opt.isSelected ? (
													<Check
														className="size-4 text-primary"
														aria-hidden="true"
													/>
												) : null}
											</span>
										</Button>
									))
								)}

								{isQuickAddCategoryVisible ? (
									<Button
										type="button"
										variant="outline"
										onClick={() => openCreateCategoryForm(searchQuery)}
										className="h-auto min-h-10 w-full justify-start gap-2 px-4 py-2 text-sm font-medium text-primary"
									>
										<Plus className="size-4 shrink-0" aria-hidden="true" />
										<span className="truncate">
											เพิ่มหมวดบริการ "{searchQuery.trim()}"
										</span>
									</Button>
								) : null}
							</div>

							<Separator />

							<Button
								type="button"
								variant="ghost"
								onClick={() => openCreateCategoryForm("")}
								className="h-auto min-h-10 w-full justify-start gap-2 px-4 py-2 text-sm font-medium text-primary"
							>
								<FolderPlus className="size-4 shrink-0" aria-hidden="true" />
								<span>เพิ่มหมวดบริการใหม่</span>
							</Button>
						</div>
					) : (
						<div className="flex flex-col gap-4 p-4">
							<div className="flex items-center gap-2">
								<Button
									type="button"
									variant="ghost"
									size="icon-sm"
									onClick={cancelCreateCategoryForm}
									aria-label="กลับไปเลือกหมวดบริการ"
								>
									<ArrowLeft className="size-4" aria-hidden="true" />
								</Button>
								<span className="text-sm font-semibold text-foreground">
									เพิ่มหมวดบริการใหม่
								</span>
							</div>

							<Field className="gap-2">
								<AppFieldLabel htmlFor="booking-new-category-name">
									ชื่อหมวดบริการ <span className="text-destructive">*</span>
								</AppFieldLabel>
								<AppInput
									id="booking-new-category-name"
									value={newCategoryName}
									onChange={(e) => setNewCategoryName(e.target.value)}
									placeholder="เช่น กายภาพบำบัด / ผิวหนัง..."
									className="text-sm"
								/>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel>ผูกกับประเภทการนัดหมาย</AppFieldLabel>
								<div className="grid grid-cols-2 gap-2">
									{appointmentTypeParentChoices.map((choice) => {
										const isSelected =
											newCategoryAppointmentType === choice.value;
										return (
											<Button
												key={choice.value}
												type="button"
												variant={isSelected ? "default" : "outline"}
												size="sm"
												onClick={() =>
													setNewCategoryAppointmentType(choice.value)
												}
												className="justify-start gap-2 text-sm"
											>
												<span
													className={cn(
														"size-2 shrink-0 rounded-full",
														choice.badgeDotClass,
													)}
													aria-hidden="true"
												/>
												<span className="truncate">{choice.label}</span>
											</Button>
										);
									})}
								</div>
							</Field>

							{inlineCategoryError ? (
								<Alert variant="destructive" className="gap-2">
									<AlertTriangle className="size-4" aria-hidden="true" />
									<AlertTitle className="text-sm font-semibold">
										ไม่สามารถเพิ่มหมวดบริการได้
									</AlertTitle>
									<AlertDescription className="text-sm leading-relaxed">
										{inlineCategoryError}
									</AlertDescription>
								</Alert>
							) : null}

							<div className="flex items-center justify-end gap-2">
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
									onClick={handleSubmitCreateCategory}
								>
									{isSubmittingCategory ? "กำลังบันทึก..." : "บันทึกหมวดบริการ"}
								</Button>
							</div>
						</div>
					)}
				</AppPopoverContent>
			</Popover>

			<AppFieldDescription className="text-xs leading-relaxed">
				เลือกหมวดเพื่อกรองรายการบริการด้านล่าง หรือเลือก "ทุกหมวดบริการ" เพื่อค้นหาทั้งหมด
			</AppFieldDescription>
		</Field>
	);
}
