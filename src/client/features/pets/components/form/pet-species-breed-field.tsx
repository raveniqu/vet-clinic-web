import { cn } from "cn";
import {
	ArrowLeft,
	Cat,
	ChevronsUpDown,
	Dna,
	Dog,
	Info,
	Loader2,
	Plus,
	Search,
	X,
} from "lucide-react";
import { usePetSpeciesBreed } from "#/client/features/pets/hooks/use-pet-species-breed";
import { formatSpeciesDisplayLabel } from "#/client/features/pets/models/pet-display.model";
import { PET_COLOR_MAX_LENGTH } from "#/client/features/pets/models/pet-form.model";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
	INPUT_GROUP_CLASSNAME,
} from "#/client/shared/components/app-input-group";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	Field,
	FieldContent,
} from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	RadioGroup,
	RadioGroupItem,
} from "#/client/shared/shadcn/components/ui/radio-group";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetSpeciesBreedField() {
	const {
		hasSpeciesChanged,
		initialSpeciesLabel,
		color,
		colorLength,
		isColorOverLimit,
		colorError,
		handleColorChange,
		speciesId,
		dogSpeciesId,
		catSpeciesId,
		selectedSpecies,
		selectedSpeciesLabel,
		isDog,
		isCat,
		isLoadingSpecies,
		isLoadingBreeds,
		isCreatingSpecies,
		isCreatingBreed,
		isExoticMode,
		isExoticPopoverOpen,
		setIsExoticPopoverOpen,
		exoticSearchQuery,
		filteredExoticSpecies,
		isAddingNewSpeciesInline,
		newSpeciesName,
		breedId,
		breedTriggerRef,
		hasSelectedBreed,
		currentBreedLabel,
		filteredBreeds,
		isBreedPopoverOpen,
		setIsBreedPopoverOpen,
		breedSearchQuery,
		isAddingCustomBreedInline,
		newCustomBreedInput,
		isQuickAddCustomBreedVisible,
		handleSelectSpecies,
		handleEnterExoticMode,
		handleLeaveExoticMode,
		handleSelectBreed,
		handleClearBreed,
		handleCreateCustomBreed,
		handleCreateCustomSpecies,
		handleStartAddNewSpecies,
		handleCancelNewSpeciesInline,
		handleStartAddCustomBreed,
		handleCancelCustomBreedInline,
		handleExoticSearchChange,
		handleBreedSearchChange,
		handleNewSpeciesNameChange,
		handleNewCustomBreedInputChange,
		handleBreedSearchKeyDown,
		handleCustomBreedInputKeyDown,
		handleExoticSearchKeyDown,
		handleNewSpeciesNameKeyDown,
	} = usePetSpeciesBreed();

	const isMobile = useIsMobile();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<Dna aria-hidden="true" />
				<span>สายพันธุ์และลักษณะเด่น</span>
			</AppFieldLegend>
			<FieldContent className="gap-6">
				<Field className="gap-2">
					<AppFieldLabel>
						<span>ชนิดสัตว์</span>
						<span className="font-bold text-destructive">*</span>
					</AppFieldLabel>

					{!isExoticMode ? (
						<FieldContent className="flex flex-col gap-2">
							<RadioGroup
								value={String(speciesId)}
								onValueChange={(value) => handleSelectSpecies(Number(value))}
								className="grid grid-cols-1 gap-3 md:grid-cols-2"
							>
								<AppFieldLabel
									htmlFor="species-dog"
									className="min-h-18 cursor-pointer justify-center"
								>
									<Field
										orientation="horizontal"
										className="w-full items-center justify-between gap-2"
									>
										<div className="flex items-center gap-4">
											<div
												className={cn(
													"flex size-9 items-center justify-center rounded-full transition-colors",
													isDog
														? "bg-primary text-primary-foreground"
														: "bg-muted text-muted-foreground",
												)}
											>
												<Dog className="size-4" aria-hidden="true" />
											</div>
											<FieldContent className="gap-2">
												<AppFieldTitle className="md:text-base">
													สุนัข
												</AppFieldTitle>
											</FieldContent>
										</div>
										<RadioGroupItem
											value={String(dogSpeciesId)}
											id="species-dog"
										/>
									</Field>
								</AppFieldLabel>

								<AppFieldLabel
									htmlFor="species-cat"
									className="min-h-18 cursor-pointer justify-center"
								>
									<Field
										orientation="horizontal"
										className="w-full items-center justify-between gap-2"
									>
										<div className="flex items-center gap-4">
											<div
												className={cn(
													"flex size-9 items-center justify-center rounded-full transition-colors",
													isCat
														? "bg-primary text-primary-foreground"
														: "bg-muted text-muted-foreground",
												)}
											>
												<Cat className="size-4" aria-hidden="true" />
											</div>
											<FieldContent className="gap-2">
												<AppFieldTitle className="md:text-base">
													แมว
												</AppFieldTitle>
											</FieldContent>
										</div>
										<RadioGroupItem
											value={String(catSpeciesId)}
											id="species-cat"
										/>
									</Field>
								</AppFieldLabel>
							</RadioGroup>

							<div className="flex justify-end">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleEnterExoticMode}
									className="gap-2 text-muted-foreground hover:text-foreground"
								>
									<Plus className="size-4" aria-hidden="true" />
									<span>สัตว์เลี้ยงพิเศษและอื่นๆ</span>
								</Button>
							</div>
						</FieldContent>
					) : (
						<FieldContent className="flex flex-col gap-2">
							<DropdownMenu
								open={isExoticPopoverOpen}
								onOpenChange={setIsExoticPopoverOpen}
							>
								<DropdownMenuTrigger
									render={
										<Button
											type="button"
											variant="outline"
											className="h-18 gap-4 rounded-xl border-primary/30 bg-primary/5 px-4 py-6"
										/>
									}
								>
									<span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
										<AppSpeciesIcon code={selectedSpecies?.speciesCode} />
									</span>
									<span className="flex flex-col items-start gap-0">
										<AppFieldTitle className="md:text-base">
											{selectedSpeciesLabel}
										</AppFieldTitle>
									</span>
									<ChevronsUpDown
										className="ml-auto size-4 shrink-0 opacity-50"
										aria-hidden="true"
									/>
								</DropdownMenuTrigger>
								<AppDropdownMenuContent>
									<DropdownMenuGroup>
										<AppInputGroup>
											<AppInputGroupInput
												placeholder="ค้นหาสัตว์เลี้ยงพิเศษ (เช่น กระต่าย, แฮมสเตอร์, นก, งู)..."
												value={exoticSearchQuery}
												onChange={handleExoticSearchChange}
												onKeyDown={handleExoticSearchKeyDown}
												autoFocus
											/>
											<InputGroupAddon>
												<Search
													className="size-4 text-muted-foreground"
													aria-hidden="true"
												/>
											</InputGroupAddon>
										</AppInputGroup>
										<DropdownMenuSeparator />
										<DropdownMenuRadioGroup
											value={String(speciesId)}
											onValueChange={(value) =>
												handleSelectSpecies(Number(value))
											}
										>
											<div className="max-h-48 overflow-y-auto">
												{isLoadingSpecies ? (
													<div className="py-4 text-center text-sm text-muted-foreground">
														กำลังโหลดชนิดสัตว์...
													</div>
												) : filteredExoticSpecies.length === 0 ? (
													<div className="py-4 text-center text-sm text-muted-foreground">
														ไม่พบชนิดสัตว์ที่ตรงกับ &quot;{exoticSearchQuery}&quot;
													</div>
												) : (
													filteredExoticSpecies.map((species) => (
														<DropdownMenuRadioItem
															key={species.id}
															value={String(species.id)}
															className="gap-2"
															closeOnClick
														>
															<AppSpeciesIcon code={species.speciesCode} />
															<span>
																{formatSpeciesDisplayLabel(species.speciesCode)}
															</span>
														</DropdownMenuRadioItem>
													))
												)}
											</div>
										</DropdownMenuRadioGroup>
									</DropdownMenuGroup>
									<DropdownMenuSeparator />
									<DropdownMenuGroup>
										{!isAddingNewSpeciesInline ? (
											<Button
												type="button"
												variant="link"
												size={isMobile ? "xs" : "sm"}
												className="w-full justify-end"
												onClick={handleStartAddNewSpecies}
											>
												<Plus className="size-4 shrink-0" aria-hidden="true" />
												<span>เพิ่มชนิดสัตว์ใหม่</span>
											</Button>
										) : (
											<Field className="gap-2 p-1">
												<AppFieldLabel
													htmlFor="register-new-species"
													className="pl-2"
												>
													ลงทะเบียนชนิดสัตว์ใหม่
												</AppFieldLabel>
												<div className="flex items-center gap-2">
													<AppInput
														id="register-new-species"
														placeholder="ชื่อชนิดสัตว์ (เช่น เม่นแคระ, เฟอร์เรต)"
														value={newSpeciesName}
														onChange={handleNewSpeciesNameChange}
														onKeyDown={handleNewSpeciesNameKeyDown}
														className={`text-sm placeholder:text-xs ${isMobile ? "h-6" : "h-8"}`}
													/>
													<Button
														type="button"
														size={isMobile ? "xs" : "sm"}
														disabled={
															!newSpeciesName.trim() || isCreatingSpecies
														}
														onClick={() => void handleCreateCustomSpecies()}
														className="px-4"
													>
														{isCreatingSpecies ? (
															<Loader2
																className="size-4 animate-spin"
																aria-hidden="true"
															/>
														) : (
															"เพิ่ม"
														)}
													</Button>
													<Button
														type="button"
														variant="ghost"
														size={isMobile ? "xs" : "sm"}
														disabled={isCreatingSpecies}
														onClick={handleCancelNewSpeciesInline}
														className="px-2"
													>
														ยกเลิก
													</Button>
												</div>
											</Field>
										)}
									</DropdownMenuGroup>
								</AppDropdownMenuContent>
							</DropdownMenu>

							<div className="flex justify-start">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleLeaveExoticMode}
									title="ย้อนกลับ"
									className="gap-2 text-muted-foreground hover:text-foreground"
								>
									<ArrowLeft className="size-4" aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
							</div>
						</FieldContent>
					)}

					{hasSpeciesChanged ? (
						<Alert className="gap-2">
							<Info aria-hidden="true" />
							<AlertTitle className="leading-relaxed">
								เปลี่ยนชนิดสัตว์เลี้ยง
								{initialSpeciesLabel ? ` (เดิม: ${initialSpeciesLabel})` : ""}
							</AlertTitle>
							<AlertDescription className="leading-relaxed">
								การเปลี่ยนชนิดสัตว์จะล้างค่าสายพันธุ์เดิม และอาจส่งผลต่อเกณฑ์วัคซีนหรือเวชระเบียน
							</AlertDescription>
						</Alert>
					) : null}
				</Field>

				<Field className="gap-2">
					<AppFieldLabel htmlFor="breed-select-trigger">
						สายพันธุ์ (ไม่บังคับ)
					</AppFieldLabel>
					<div className="flex items-center gap-2">
						<DropdownMenu
							open={isBreedPopoverOpen}
							onOpenChange={setIsBreedPopoverOpen}
						>
							<DropdownMenuTrigger
								id="breed-select-trigger"
								render={
									<Button
										ref={breedTriggerRef}
										type="button"
										variant="outline"
										role="combobox"
										aria-expanded={isBreedPopoverOpen}
										className={cn(
											INPUT_GROUP_CLASSNAME,
											"min-w-0 flex-1 justify-between font-normal",
											!hasSelectedBreed && "text-muted-foreground",
										)}
									/>
								}
							>
								<span className="truncate">{currentBreedLabel}</span>
								<ChevronsUpDown
									className="ml-2 size-4 shrink-0 opacity-50"
									aria-hidden="true"
								/>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="bg-popover/95 backdrop-blur-md">
								<DropdownMenuGroup>
									<AppInputGroup>
										<AppInputGroupInput
											placeholder="ค้นหาหรือพิมพ์สายพันธุ์ใหม่..."
											value={breedSearchQuery}
											onChange={handleBreedSearchChange}
											onKeyDown={handleBreedSearchKeyDown}
											autoFocus
										/>
										<InputGroupAddon>
											<Search
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
										</InputGroupAddon>
									</AppInputGroup>
									<DropdownMenuSeparator />
									<DropdownMenuRadioGroup
										value={breedId !== null ? String(breedId) : ""}
										onValueChange={(value) => {
											if (!value) return;
											handleSelectBreed(Number(value));
										}}
									>
										<div className="max-h-56 overflow-y-auto">
											{isLoadingBreeds ? (
												<div className="py-4 text-center text-sm text-muted-foreground">
													กำลังโหลดรายการสายพันธุ์...
												</div>
											) : filteredBreeds.length === 0 ? (
												<div className="py-4 text-center text-sm text-muted-foreground">
													{breedSearchQuery.trim()
														? `ไม่พบสายพันธุ์ที่ตรงกับ "${breedSearchQuery}"`
														: "ยังไม่มีสายพันธุ์มาตรฐานสำหรับชนิดสัตว์นี้"}
												</div>
											) : (
												filteredBreeds.map((breed) => (
													<DropdownMenuRadioItem
														value={String(breed.id)}
														key={breed.id}
														className="gap-2"
														closeOnClick
													>
														<span className="font-medium text-foreground">
															{breed.breedCode}
														</span>
													</DropdownMenuRadioItem>
												))
											)}
										</div>
									</DropdownMenuRadioGroup>
									<DropdownMenuSeparator />
									<DropdownMenuGroup>
										{isQuickAddCustomBreedVisible ? (
											<Button
												type="button"
												size="sm"
												variant="link"
												disabled={isCreatingBreed}
												className="w-full justify-end"
												onClick={() =>
													void handleCreateCustomBreed(breedSearchQuery)
												}
											>
												{isCreatingBreed ? (
													<Loader2
														className="size-4 animate-spin"
														aria-hidden="true"
													/>
												) : (
													<Plus aria-hidden="true" />
												)}
												<span className="truncate">
													เพิ่ม &quot;{breedSearchQuery.trim()}&quot; เป็นสายพันธุ์ใหม่
												</span>
											</Button>
										) : !isAddingCustomBreedInline ? (
											<Button
												type="button"
												size={isMobile ? "xs" : "sm"}
												onClick={handleStartAddCustomBreed}
												className="w-full justify-end"
												variant="link"
											>
												<Plus aria-hidden="true" />
												<span>เพิ่มสายพันธุ์กำหนดเอง</span>
											</Button>
										) : (
											<Field className="gap-2 p-1">
												<AppFieldLabel
													htmlFor="new-breed-input"
													className="pl-2"
												>
													เพิ่มสายพันธุ์ใหม่สำหรับ {selectedSpeciesLabel}
												</AppFieldLabel>
												<div className="flex items-center gap-2">
													<AppInput
														id="new-breed-input"
														placeholder="ระบุชื่อสายพันธุ์ใหม่..."
														value={newCustomBreedInput}
														onChange={handleNewCustomBreedInputChange}
														onKeyDown={handleCustomBreedInputKeyDown}
														className={`flex-1 text-sm placeholder:text-xs ${isMobile ? "h-6" : "h-8"}`}
														autoFocus
													/>
													<Button
														type="button"
														size={isMobile ? "xs" : "sm"}
														disabled={
															!newCustomBreedInput.trim() || isCreatingBreed
														}
														onClick={() =>
															void handleCreateCustomBreed(newCustomBreedInput)
														}
														className="px-4"
													>
														{isCreatingBreed ? (
															<Loader2
																className="size-4 animate-spin"
																aria-hidden="true"
															/>
														) : (
															"เพิ่ม"
														)}
													</Button>
													<Button
														type="button"
														variant="ghost"
														size={isMobile ? "xs" : "sm"}
														disabled={isCreatingBreed}
														onClick={handleCancelCustomBreedInline}
														className="px-2"
													>
														ยกเลิก
													</Button>
												</div>
											</Field>
										)}
									</DropdownMenuGroup>
								</DropdownMenuGroup>
							</DropdownMenuContent>
						</DropdownMenu>

						{hasSelectedBreed ? (
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={handleClearBreed}
								aria-label="ล้างการเลือกสายพันธุ์"
								title="ล้างการเลือกสายพันธุ์"
								className="shrink-0"
							>
								<X className="size-4" aria-hidden="true" />
							</Button>
						) : null}
					</div>
				</Field>

				<Field data-invalid={Boolean(colorError)} className="gap-2">
					<AppFieldLabel htmlFor="pet-color">สีขนและตำหนิ (ไม่บังคับ)</AppFieldLabel>
					<AppInput
						id="pet-color"
						value={color}
						onChange={handleColorChange}
						placeholder="เช่น ขาว-ครีม, ดำ-น้ำตาล, ลายสลิดสีน้ำตาล"
						aria-invalid={Boolean(colorError)}
						aria-describedby={
							colorError
								? "pet-color-description pet-color-error"
								: "pet-color-description"
						}
					/>
					<AppFieldDescription
						id="pet-color-description"
						className="flex items-center justify-between gap-2"
					>
						<span>
							ระบุสีขนเด่นหรือลักษณะตำหนิเฉพาะตัว (สูงสุด {PET_COLOR_MAX_LENGTH} ตัวอักษร)
						</span>
						<span
							className={cn(
								"shrink-0 tabular-nums",
								isColorOverLimit
									? "font-medium text-destructive"
									: "text-muted-foreground",
							)}
						>
							{colorLength}/{PET_COLOR_MAX_LENGTH}
						</span>
					</AppFieldDescription>
					{colorError ? (
						<AppFieldError id="pet-color-error">{colorError}</AppFieldError>
					) : null}
				</Field>
			</FieldContent>
		</AppFieldSet>
	);
}
