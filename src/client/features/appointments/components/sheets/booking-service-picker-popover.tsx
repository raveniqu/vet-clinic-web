import { cn } from "cn";
import {
	AlertTriangle,
	ArrowLeft,
	Check,
	ChevronsUpDown,
	FolderPlus,
	Plus,
	Search,
	X,
} from "lucide-react";
import {
	INLINE_DURATION_PRESETS,
	useBookingServicePicker,
} from "#/client/features/appointments/hooks/use-booking-service-picker";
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
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function BookingServicePickerPopover() {
	const {
		hasDraft,
		isOpen,
		setIsOpen,
		viewMode,
		searchInputRef,
		searchQuery,
		handleSearchChange,
		handleClearSearch,
		handleSearchKeyDown,
		selectedCategoryFilter,
		setSelectedCategoryFilter,
		orderedCategoryTabs,
		groupedCatalogs,
		isQuickAddServiceVisible,
		toggleService,
		openCreateServiceInline,
		openCreateCategoryInline,
		returnFromInlineForm,
		newServiceName,
		setNewServiceName,
		newServiceCategoryId,
		setNewServiceCategoryId,
		newServiceDuration,
		setNewServiceDuration,
		handleNewServiceDurationInput,
		limitToSelectedPetSpecies,
		setLimitToSelectedPetSpecies,
		selectedPetSpeciesLabel,
		inlineServiceError,
		isSubmittingService,
		handleSubmitCreateService,
		newCategoryName,
		setNewCategoryName,
		newCategoryAppointmentType,
		setNewCategoryAppointmentType,
		appointmentTypeParentChoices,
		inlineCategoryError,
		isSubmittingCategory,
		handleSubmitCreateCategory,
	} = useBookingServicePicker();

	if (!hasDraft) return null;

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<PopoverTrigger
				render={
					<Button
						id="booking-service-picker-trigger"
						type="button"
						variant="outline"
						className="min-h-11 w-full justify-between gap-2 font-normal text-muted-foreground hover:text-foreground"
					/>
				}
			>
				<span className="flex min-w-0 items-center gap-2">
					<Search className="size-4 shrink-0" aria-hidden="true" />
					<span className="truncate">
						ค้นหาบริการจากทุกหมวด / เพิ่มบริการหรือหมวดใหม่...
					</span>
				</span>
				<ChevronsUpDown
					className="size-4 shrink-0 opacity-50"
					aria-hidden="true"
				/>
			</PopoverTrigger>

			<PopoverContent
				align="start"
				className="w-(--anchor-width) min-w-72 gap-4 p-4"
			>
				{viewMode === "browse" ? (
					<div className="flex flex-col gap-4">
						<div className="flex items-center gap-2">
							<AppInputGroup className="min-w-0 flex-1">
								<InputGroupAddon>
									<Search
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
								</InputGroupAddon>
								<AppInputGroupInput
									ref={searchInputRef}
									type="search"
									value={searchQuery}
									onChange={handleSearchChange}
									onKeyDown={handleSearchKeyDown}
									placeholder="พิมพ์ชื่อบริการ, รหัส SRV-... หรือชื่อหมวด..."
									autoFocus
								/>
							</AppInputGroup>
							{searchQuery.length > 0 ? (
								<Button
									type="button"
									variant="ghost"
									size="icon"
									onClick={handleClearSearch}
									aria-label="ล้างคำค้นหาบริการ"
								>
									<X className="size-4" aria-hidden="true" />
								</Button>
							) : null}
						</div>

						<div className="flex [scrollbar-width:thin] items-center gap-2 overflow-x-auto pb-2">
							<Button
								type="button"
								size="sm"
								variant={
									selectedCategoryFilter === "ALL" ? "default" : "outline"
								}
								onClick={() => setSelectedCategoryFilter("ALL")}
								className="shrink-0"
							>
								ทุกหมวด
							</Button>
							{orderedCategoryTabs.map((category) => (
								<Button
									key={category.serviceCategoryId}
									type="button"
									size="sm"
									variant={
										selectedCategoryFilter === category.serviceCategoryId
											? "default"
											: "outline"
									}
									onClick={() =>
										setSelectedCategoryFilter(category.serviceCategoryId)
									}
									className="shrink-0"
								>
									{category.categoryName}
								</Button>
							))}
						</div>

						<Separator />

						<div className="flex max-h-60 [scrollbar-width:thin] flex-col gap-4 overflow-y-auto">
							{groupedCatalogs.length === 0 ? (
								<div className="py-4 text-center text-sm leading-relaxed text-muted-foreground">
									{searchQuery.trim()
										? `ไม่พบบริการที่ตรงกับ "${searchQuery.trim()}"`
										: "ยังไม่มีรายการบริการในหมวดนี้"}
								</div>
							) : (
								groupedCatalogs.map((group) => (
									<div
										key={group.category.serviceCategoryId}
										className="flex flex-col gap-2"
									>
										<div className="flex items-center justify-between gap-2 px-2">
											<span className="text-xs font-semibold text-muted-foreground">
												{group.category.categoryName}
											</span>
											{group.category.parentCategoryId !== null ? (
												<Badge variant="outline">หมวดกำหนดเอง</Badge>
											) : null}
										</div>
										<div className="flex flex-col gap-2">
											{group.rows.map((row) => (
												<Button
													key={row.service.serviceCatalogId}
													type="button"
													variant={row.isSelected ? "secondary" : "ghost"}
													aria-pressed={row.isSelected}
													onClick={() =>
														toggleService(row.service.serviceCatalogId)
													}
													className={cn(
														"h-auto min-h-11 w-full justify-between gap-2 px-2 py-2 text-left whitespace-normal",
														!row.isSpeciesCompatible && "opacity-75",
													)}
												>
													<span className="flex min-w-0 flex-1 items-start gap-2">
														{row.isSelected ? (
															<Check
																className="size-4 shrink-0 text-primary"
																aria-hidden="true"
															/>
														) : (
															<Plus
																className="size-4 shrink-0 text-muted-foreground"
																aria-hidden="true"
															/>
														)}
														<span className="flex min-w-0 flex-1 flex-col gap-2">
															<span className="text-sm leading-relaxed font-medium text-foreground">
																{row.service.serviceName}
															</span>
															{row.speciesLabel || row.isCustom ? (
																<span className="flex flex-wrap items-center gap-2">
																	{row.speciesLabel ? (
																		<Badge variant="secondary">
																			{row.speciesLabel}
																		</Badge>
																	) : null}
																	{row.isCustom ? (
																		<Badge variant="outline">กำหนดเอง</Badge>
																	) : null}
																</span>
															) : null}
														</span>
													</span>
													<Badge
														variant="outline"
														className="shrink-0 tabular-nums"
													>
														{row.totalDurationMinutes} น.
													</Badge>
												</Button>
											))}
										</div>
									</div>
								))
							)}
						</div>

						<Separator />

						<div className="flex flex-wrap items-center justify-between gap-2">
							{isQuickAddServiceVisible ? (
								<Button
									type="button"
									variant="link"
									size="sm"
									onClick={() => openCreateServiceInline(searchQuery)}
									className="max-w-full justify-start"
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span className="truncate">
										เพิ่ม &quot;{searchQuery.trim()}&quot; เป็นบริการใหม่
									</span>
								</Button>
							) : (
								<Button
									type="button"
									variant="link"
									size="sm"
									onClick={() => openCreateServiceInline()}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>เพิ่มบริการใหม่</span>
								</Button>
							)}

							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => openCreateCategoryInline("browse")}
							>
								<FolderPlus data-icon="inline-start" aria-hidden="true" />
								<span>+ หมวดใหม่</span>
							</Button>
						</div>
					</div>
				) : viewMode === "createService" ? (
					<div className="flex flex-col gap-4">
						<div className="flex items-center justify-between gap-2">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={returnFromInlineForm}
							>
								<ArrowLeft data-icon="inline-start" aria-hidden="true" />
								<span>กลับไปรายการบริการ</span>
							</Button>
							<span className="text-sm font-semibold text-foreground">
								เพิ่มรายการบริการใหม่
							</span>
						</div>

						<Separator />

						{inlineServiceError ? (
							<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
								<AlertTriangle className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ไม่สามารถบันทึกบริการได้
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									{inlineServiceError}
								</AlertDescription>
							</Alert>
						) : null}

						<Field className="gap-2">
							<AppFieldLabel htmlFor="inline-service-name">
								ชื่อรายการบริการ <span className="text-destructive">*</span>
							</AppFieldLabel>
							<AppInput
								id="inline-service-name"
								value={newServiceName}
								onChange={(e) => setNewServiceName(e.target.value)}
								placeholder="เช่น ผ่าตัดทำหมันแมวเพศเมีย (แผลเล็ก)"
								autoFocus
							/>
						</Field>

						<Field className="gap-2">
							<div className="flex items-center justify-between gap-2">
								<AppFieldLabel>
									หมวดบริการ <span className="text-destructive">*</span>
								</AppFieldLabel>
								<Button
									type="button"
									variant="link"
									size="sm"
									onClick={() => openCreateCategoryInline("createService")}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>เพิ่มหมวดใหม่</span>
								</Button>
							</div>
							<div className="flex max-h-32 [scrollbar-width:thin] flex-wrap gap-2 overflow-y-auto">
								{orderedCategoryTabs.map((category) => (
									<Button
										key={category.serviceCategoryId}
										type="button"
										size="sm"
										variant={
											newServiceCategoryId === category.serviceCategoryId
												? "default"
												: "outline"
										}
										onClick={() =>
											setNewServiceCategoryId(category.serviceCategoryId)
										}
									>
										{category.categoryName}
									</Button>
								))}
							</div>
						</Field>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="inline-service-duration">
								ระยะเวลาโดยประมาณ (นาที){" "}
								<span className="text-destructive">*</span>
							</AppFieldLabel>
							<div className="flex flex-wrap items-center gap-2">
								{INLINE_DURATION_PRESETS.map((mins) => (
									<Button
										key={mins}
										type="button"
										size="sm"
										variant={
											newServiceDuration === mins ? "default" : "outline"
										}
										onClick={() => setNewServiceDuration(mins)}
										className="tabular-nums"
									>
										{mins} น.
									</Button>
								))}
								<AppInput
									id="inline-service-duration"
									type="text"
									inputMode="numeric"
									value={
										newServiceDuration > 0 ? String(newServiceDuration) : ""
									}
									onChange={handleNewServiceDurationInput}
									placeholder="นาที"
									className="w-20 tabular-nums"
								/>
							</div>
						</Field>

						{selectedPetSpeciesLabel ? (
							<Field orientation="horizontal" className="gap-2">
								<Checkbox
									id="inline-service-species-limit"
									checked={limitToSelectedPetSpecies}
									onCheckedChange={(checked) =>
										setLimitToSelectedPetSpecies(checked === true)
									}
								/>
								<AppFieldLabel
									htmlFor="inline-service-species-limit"
									className="text-sm font-medium text-foreground"
								>
									แนะนำบริการนี้เฉพาะกลุ่ม “{selectedPetSpeciesLabel}”
								</AppFieldLabel>
							</Field>
						) : null}

						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={returnFromInlineForm}
							>
								ยกเลิก
							</Button>
							<Button
								type="button"
								disabled={isSubmittingService}
								onClick={handleSubmitCreateService}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มบริการนี้และเลือกใช้นัดนี้</span>
							</Button>
						</div>
					</div>
				) : (
					<div className="flex flex-col gap-4">
						<div className="flex items-center justify-between gap-2">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={returnFromInlineForm}
							>
								<ArrowLeft data-icon="inline-start" aria-hidden="true" />
								<span>กลับ</span>
							</Button>
							<span className="text-sm font-semibold text-foreground">
								เพิ่มหมวดบริการใหม่
							</span>
						</div>

						<Separator />

						{inlineCategoryError ? (
							<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
								<AlertTriangle className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ไม่สามารถสร้างหมวดบริการได้
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									{inlineCategoryError}
								</AlertDescription>
							</Alert>
						) : null}

						<Field className="gap-2">
							<AppFieldLabel htmlFor="inline-category-name">
								ชื่อหมวดบริการ <span className="text-destructive">*</span>
							</AppFieldLabel>
							<AppInput
								id="inline-category-name"
								value={newCategoryName}
								onChange={(e) => setNewCategoryName(e.target.value)}
								placeholder="เช่น กายภาพบำบัด / ตรวจหัวใจ"
								autoFocus
							/>
						</Field>

						<Field className="gap-2">
							<AppFieldLabel>
								กลุ่มประเภทการนัดบนปฏิทิน <span className="text-destructive">*</span>
							</AppFieldLabel>
							<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
								{appointmentTypeParentChoices.map((choice) => (
									<Button
										key={choice.value}
										type="button"
										size="sm"
										variant={
											newCategoryAppointmentType === choice.value
												? "default"
												: "outline"
										}
										onClick={() => setNewCategoryAppointmentType(choice.value)}
										className="justify-start gap-2"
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
								))}
							</div>
							<AppFieldDescription>
								กำหนดสีและการแนะนำบริการเมื่อสร้างนัดหมายภายใต้หมวดนี้
							</AppFieldDescription>
						</Field>

						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={returnFromInlineForm}
							>
								ยกเลิก
							</Button>
							<Button
								type="button"
								disabled={isSubmittingCategory}
								onClick={handleSubmitCreateCategory}
							>
								<FolderPlus data-icon="inline-start" aria-hidden="true" />
								<span>บันทึกหมวดบริการใหม่</span>
							</Button>
						</div>
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
}
