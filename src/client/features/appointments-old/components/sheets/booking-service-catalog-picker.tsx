import {
	AlertTriangle,
	ArrowLeft,
	ChevronsUpDown,
	Plus,
	Search,
	X,
} from "lucide-react";
import {
	INLINE_DURATION_PRESETS,
	useBookingServiceCatalogPicker,
} from "#/client/features/appointments-old/hooks/use-booking-service-catalog-picker";
import {
	AppFieldDescription,
	AppFieldLabel,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { AppPopoverTrigger } from "#/client/shared/components/app-popover";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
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
} from "#/client/shared/shadcn/components/ui/popover";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function BookingServiceCatalogPicker() {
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
		activeCategories,
		groupedCatalogs,
		hasOnlySelectedMatches,
		selectedCount,
		isQuickAddServiceVisible,
		triggerLabel,
		toggleService,
		openCreateServiceForm,
		cancelCreateServiceForm,
		newServiceName,
		setNewServiceName,
		newServiceCategoryId,
		setNewServiceCategoryId,
		newServiceDuration,
		setNewServiceDuration,
		limitToSelectedPetSpecies,
		setLimitToSelectedPetSpecies,
		selectedPetSpeciesLabel,
		inlineServiceError,
		isSubmittingService,
		handleSubmitCreateService,
	} = useBookingServiceCatalogPicker();

	if (!hasDraft) return null;

	const categorySelectItems = activeCategories.map((cat) => ({
		value: String(cat.serviceCategoryId),
		label: cat.categoryName,
	}));

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<AppPopoverTrigger
				render={
					<Button
						id="booking-service-picker-trigger"
						type="button"
						variant="outline"
						className="h-auto min-h-10 w-full justify-between gap-2 px-4 py-2 text-sm font-normal text-muted-foreground"
					/>
				}
			>
				<span className="flex min-w-0 items-center gap-2">
					<Search className="size-4 shrink-0" aria-hidden="true" />
					<span className="truncate">{triggerLabel}</span>
				</span>
				<ChevronsUpDown className="size-4 shrink-0" aria-hidden="true" />
			</AppPopoverTrigger>

			<PopoverContent align="start" className="w-(--anchor-width) min-w-80 p-0">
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
								placeholder="พิมพ์ชื่อบริการหรือรหัสบริการ..."
								className="text-sm"
							/>
							{searchQuery.length > 0 ? (
								<InputGroupAddon align="inline-end">
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										onClick={handleClearSearch}
										aria-label="ล้างคำค้นหาบริการ"
									>
										<X className="size-4" aria-hidden="true" />
									</Button>
								</InputGroupAddon>
							) : null}
						</AppInputGroup>

						{selectedCount > 0 ? (
							<div className="flex items-center justify-between gap-2 px-2 text-xs text-muted-foreground">
								<span>คลิกเพื่อเพิ่มลงรายการที่เลือก</span>
								<Badge variant="secondary" className="tabular-nums">
									เลือกแล้ว {selectedCount} รายการ
								</Badge>
							</div>
						) : null}

						<div className="flex max-h-72 flex-col gap-2 overflow-y-auto py-2">
							{groupedCatalogs.length === 0 ? (
								<p className="px-4 py-4 text-center text-sm leading-relaxed text-muted-foreground">
									{hasOnlySelectedMatches
										? "รายการบริการที่ตรงกับเงื่อนไขถูกเลือกไว้ด้านล่างแล้ว"
										: "ไม่พบรายการบริการในหมวดที่เลือก"}
								</p>
							) : (
								groupedCatalogs.map((group) => (
									<div
										key={group.category.serviceCategoryId}
										className="flex flex-col gap-2"
									>
										<div className="px-4 text-xs font-semibold text-muted-foreground">
											{group.category.categoryName}
										</div>
										{group.rows.map((row) => (
											<Button
												key={row.service.serviceCatalogId}
												type="button"
												variant="ghost"
												onClick={() =>
													toggleService(row.service.serviceCatalogId)
												}
												className="h-auto min-h-10 w-full justify-between gap-2 px-4 py-2 text-sm font-normal"
											>
												<span className="flex min-w-0 items-center gap-2">
													<Plus
														className="shrink-0 text-primary"
														aria-hidden="true"
													/>
													<span className="truncate font-medium">
														{row.service.serviceName}
													</span>
													{row.speciesLabel ? (
														<Badge variant="outline" className="text-xs">
															{row.speciesLabel}
														</Badge>
													) : null}
													{row.isCustom ? (
														<Badge variant="secondary" className="text-xs">
															เพิ่มเอง
														</Badge>
													) : null}
												</span>
												<Badge
													variant="outline"
													className="shrink-0 text-xs tabular-nums"
												>
													{row.totalDurationMinutes} น.
												</Badge>
											</Button>
										))}
									</div>
								))
							)}

							{isQuickAddServiceVisible ? (
								<Button
									type="button"
									variant="outline"
									onClick={() => openCreateServiceForm(searchQuery)}
									className="h-auto min-h-10 w-full justify-start gap-2 px-4 py-2 text-sm font-medium text-primary"
								>
									<Plus className="size-4 shrink-0" aria-hidden="true" />
									<span className="truncate">
										เพิ่มบริการใหม่ "{searchQuery.trim()}"
									</span>
								</Button>
							) : null}
						</div>

						<Separator />

						<Button
							type="button"
							variant="ghost"
							onClick={() => openCreateServiceForm("")}
							className="h-auto min-h-10 w-full justify-start gap-2 px-4 py-2 text-sm font-medium text-primary"
						>
							<Plus className="size-4 shrink-0" aria-hidden="true" />
							<span>เพิ่มบริการใหม่</span>
						</Button>
					</div>
				) : (
					<div className="flex flex-col gap-4 p-4">
						<div className="flex items-center gap-2">
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								onClick={cancelCreateServiceForm}
								aria-label="กลับไปเลือกรายการบริการ"
							>
								<ArrowLeft className="size-4" aria-hidden="true" />
							</Button>
							<span className="text-sm font-semibold text-foreground">
								เพิ่มบริการใหม่
							</span>
						</div>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="booking-new-service-name">
								ชื่อรายการบริการ <span className="text-destructive">*</span>
							</AppFieldLabel>
							<AppInput
								id="booking-new-service-name"
								value={newServiceName}
								onChange={(e) => setNewServiceName(e.target.value)}
								placeholder="เช่น ทำความสะอาดช่องหู / ตรวจอัลตราซาวด์..."
								className="text-sm"
							/>
						</Field>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="booking-new-service-category">
								หมวดบริการ
							</AppFieldLabel>
							<Select
								items={categorySelectItems}
								value={String(newServiceCategoryId)}
								onValueChange={(value) => {
									if (!value) return;
									const parsed = Number(value);
									if (Number.isFinite(parsed)) {
										setNewServiceCategoryId(parsed);
									}
								}}
							>
								<AppSelectTrigger
									id="booking-new-service-category"
									className="min-h-10 w-full"
								>
									<SelectValue placeholder="เลือกหมวดบริการ" />
								</AppSelectTrigger>
								<AppSelectContent>
									<SelectGroup>
										{categorySelectItems.map((item) => (
											<SelectItem key={item.value} value={item.value}>
												{item.label}
											</SelectItem>
										))}
									</SelectGroup>
								</AppSelectContent>
							</Select>
						</Field>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="booking-new-service-duration">
								ระยะเวลาโดยประมาณ (นาที)
							</AppFieldLabel>
							<div className="flex flex-wrap gap-2">
								{INLINE_DURATION_PRESETS.map((preset) => (
									<Button
										key={preset}
										type="button"
										variant={
											newServiceDuration === preset ? "default" : "outline"
										}
										size="sm"
										onClick={() => setNewServiceDuration(preset)}
									>
										{preset} น.
									</Button>
								))}
							</div>
						</Field>

						{selectedPetSpeciesLabel ? (
							<Field orientation="horizontal" className="items-center gap-2">
								<Checkbox
									id="booking-new-service-species-limit"
									checked={limitToSelectedPetSpecies}
									onCheckedChange={(checked) =>
										setLimitToSelectedPetSpecies(Boolean(checked))
									}
								/>
								<AppFieldLabel
									htmlFor="booking-new-service-species-limit"
									className="cursor-pointer text-sm font-normal text-foreground"
								>
									จำกัดเฉพาะสัตว์เลี้ยงชนิดนี้ ({selectedPetSpeciesLabel})
								</AppFieldLabel>
							</Field>
						) : null}

						<AppFieldDescription className="text-xs leading-relaxed">
							บริการที่สร้างใหม่จะถูกเพิ่มเข้าคลังบริการของคลินิกและเลือกให้อัตโนมัติ
						</AppFieldDescription>

						{inlineServiceError ? (
							<Alert variant="destructive" className="gap-2">
								<AlertTriangle className="size-4" aria-hidden="true" />
								<AlertTitle className="text-sm font-semibold">
									ไม่สามารถเพิ่มบริการได้
								</AlertTitle>
								<AlertDescription className="text-sm leading-relaxed">
									{inlineServiceError}
								</AlertDescription>
							</Alert>
						) : null}

						<div className="flex items-center justify-end gap-2">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={cancelCreateServiceForm}
							>
								ยกเลิก
							</Button>
							<Button
								type="button"
								size="sm"
								disabled={isSubmittingService}
								onClick={handleSubmitCreateService}
							>
								{isSubmittingService ? "กำลังบันทึก..." : "บันทึกและเลือกบริการ"}
							</Button>
						</div>
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
}
