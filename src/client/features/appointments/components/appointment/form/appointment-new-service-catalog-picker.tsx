import {
	ArrowLeft,
	Check,
	ChevronsUpDown,
	Plus,
	Search,
	X,
} from "lucide-react";
import {
	INLINE_DURATION_PRESETS,
	useAppointmentNewServiceCatalogPicker,
} from "#/client/features/appointments/hooks/appointment/use-appointment-new-service-catalog-picker";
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
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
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

export function AppointmentNewServiceCatalogPicker() {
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
		selectedCount,
		isQuickAddServiceVisible,
		isQuickAddServiceEnabled,
		quickAddDisabledTooltip,
		triggerLabel,
		toggleService,
		openCreateServiceForm,
		cancelCreateServiceForm,
		newServiceName,
		setNewServiceName,
		newServiceCategoryId,
		handleNewServiceCategoryChange,
		newServiceDuration,
		setNewServiceDuration,
		limitToSelectedPetSpecies,
		setLimitToSelectedPetSpecies,
		selectedPetSpeciesLabel,
		inlineServiceError,
		isSubmittingService,
		handleSubmitCreateService,
	} = useAppointmentNewServiceCatalogPicker();

	if (!hasDraft) return null;

	const categorySelectItems = activeCategories.map((cat) => ({
		value: String(cat.serviceCategoryId),
		label: cat.categoryName,
	}));

	return (
		<Field className="min-w-0 gap-2">
			<AppFieldLabel htmlFor="appointment-new-service-picker">
				เลือกบริการจากคลัง
			</AppFieldLabel>

			<Popover open={isOpen} onOpenChange={setIsOpen}>
				<AppPopoverTrigger
					render={
						<Button
							id="appointment-new-service-picker"
							type="button"
							variant="outline"
							className="h-auto min-h-10 w-full min-w-0 justify-between gap-2 overflow-hidden px-4 py-2 text-sm font-normal"
						/>
					}
				>
					<span className="flex min-w-0 items-center gap-2">
						<span className="truncate">{triggerLabel}</span>
						{selectedCount > 0 ? (
							<Badge variant="secondary" className="shrink-0 tabular-nums">
								{selectedCount}
							</Badge>
						) : null}
					</span>
					<ChevronsUpDown
						className="size-4 shrink-0 text-muted-foreground"
						aria-hidden="true"
					/>
				</AppPopoverTrigger>

				<AppPopoverContent
					className="w-80 max-w-[calc(100vw-2rem)] p-0 sm:w-96"
					align="start"
				>
					{isCreateMode ? (
						<div className="flex flex-col gap-3 p-4">
							<div className="flex items-center justify-between gap-2">
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={cancelCreateServiceForm}
								>
									<ArrowLeft aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
								<span className="text-sm font-semibold text-foreground">
									เพิ่มรายการบริการใหม่
								</span>
							</div>

							<Separator />

							<Field className="gap-2">
								<AppFieldLabel htmlFor="new-service-name-input">
									ชื่อรายการบริการ <span className="text-destructive">*</span>
								</AppFieldLabel>
								<AppInput
									id="new-service-name-input"
									value={newServiceName}
									onChange={(e) => setNewServiceName(e.target.value)}
									placeholder="เช่น ตรวจตาเฉพาะทางด้วย Slit-lamp"
								/>
							</Field>

							<Field className="gap-2">
								<AppFieldLabel htmlFor="new-service-category-select">
									หมวดบริการ
								</AppFieldLabel>
								<Select
									items={categorySelectItems}
									value={newServiceCategoryId}
									onValueChange={handleNewServiceCategoryChange}
								>
									<AppSelectTrigger
										id="new-service-category-select"
										className="w-full"
									>
										<SelectValue />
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
								<AppFieldLabel>ระยะเวลามาตรฐาน (นาที)</AppFieldLabel>
								<div className="flex flex-wrap gap-2">
									{INLINE_DURATION_PRESETS.map((mins) => (
										<Button
											key={mins}
											type="button"
											variant={
												newServiceDuration === mins ? "default" : "outline"
											}
											size="xs"
											onClick={() => setNewServiceDuration(mins)}
										>
											{mins} นาที
										</Button>
									))}
								</div>
							</Field>

							{selectedPetSpeciesLabel ? (
								<div className="flex items-center gap-2">
									<Checkbox
										id="new-service-limit-species"
										checked={limitToSelectedPetSpecies}
										onCheckedChange={(checked) =>
											setLimitToSelectedPetSpecies(Boolean(checked))
										}
									/>
									<AppFieldLabel
										htmlFor="new-service-limit-species"
										className="cursor-pointer font-normal"
									>
										จำกัดเฉพาะสายพันธุ์ {selectedPetSpeciesLabel}
									</AppFieldLabel>
								</div>
							) : null}

							{inlineServiceError ? (
								<AppAlert alertType="negative" title={inlineServiceError} />
							) : null}

							<div className="flex justify-end gap-2">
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
									onClick={() => void handleSubmitCreateService()}
								>
									<Plus aria-hidden="true" />
									<span>
										{isSubmittingService ? "กำลังบันทึก..." : "เพิ่มและเลือก"}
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
										placeholder="พิมพ์ชื่อบริการหรือรหัส..."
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

							<div className="flex max-h-64 flex-col gap-3 overflow-y-auto p-2">
								{groupedCatalogs.length === 0 ? (
									<p className="px-2 py-4 text-center text-xs text-muted-foreground">
										ไม่พบรายการบริการในหมวดหมู่นี้
									</p>
								) : (
									groupedCatalogs.map((group) => (
										<div key={group.groupKey} className="flex flex-col gap-1">
											<span className="px-2 text-xs font-medium text-muted-foreground">
												{group.label}
											</span>
											{group.items.map((item) => (
												<Button
													key={item.service.serviceCatalogId}
													type="button"
													variant={item.isSelected ? "secondary" : "ghost"}
													size="sm"
													className="h-auto justify-between gap-2 px-2 py-2 text-left font-normal"
													onClick={() =>
														toggleService(item.service.serviceCatalogId)
													}
												>
													<span className="flex min-w-0 items-center gap-2">
														<Check
															className={
																item.isSelected
																	? "size-4 shrink-0 text-primary opacity-100"
																	: "size-4 shrink-0 opacity-20"
															}
															aria-hidden="true"
														/>
														<span className="flex min-w-0 flex-col">
															<span className="truncate text-sm font-medium text-foreground">
																{item.service.serviceName}
															</span>
															<span className="truncate text-xs text-muted-foreground">
																{item.categoryName} ·{" "}
																{item.service.defaultDurationMinutes} นาที
																{!item.isSpeciesApplicable
																	? " · ต่างกลุ่มสายพันธุ์"
																	: ""}
															</span>
														</span>
													</span>
												</Button>
											))}
										</div>
									))
								)}
							</div>

							{isQuickAddServiceVisible ? (
								<>
									<Separator />
									<div className="p-2">
										{isQuickAddServiceEnabled ? (
											<Button
												type="button"
												variant="ghost"
												size="sm"
												className="w-full justify-start text-primary"
												onClick={openCreateServiceForm}
											>
												<Plus aria-hidden="true" />
												<span>
													{searchQuery.trim()
														? `เพิ่มบริการ "${searchQuery.trim()}"`
														: "เพิ่มรายการบริการใหม่"}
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
																	? `เพิ่มบริการ "${searchQuery.trim()}"`
																	: "เพิ่มรายการบริการใหม่"}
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
				เลือกได้หลายรายการ ระบบคำนวณเวลารวมให้อัตโนมัติ
			</AppFieldDescription>
		</Field>
	);
}
