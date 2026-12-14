import { cn } from "cn";
import { ChevronsUpDown, Loader2, Plus, Search, X } from "lucide-react";
import { usePetBreedSelector } from "#/client/features/pets/hooks/use-pet-breed-selector";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
	INPUT_GROUP_CLASSNAME,
} from "#/client/shared/components/app-input-group";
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
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetBreedSelector() {
	const isMobile = useIsMobile();
	const {
		breedId,
		breedTriggerRef,
		selectedSpeciesLabel,
		isLoadingBreeds,
		isCreatingBreed,
		hasSelectedBreed,
		currentBreedLabel,
		filteredBreeds,
		isBreedPopoverOpen,
		setIsBreedPopoverOpen,
		breedSearchQuery,
		isAddingCustomBreedInline,
		newCustomBreedInput,
		isQuickAddCustomBreedVisible,
		handleSelectBreed,
		handleClearBreed,
		handleCreateCustomBreed,
		handleStartAddCustomBreed,
		handleCancelCustomBreedInline,
		handleBreedSearchChange,
		handleNewCustomBreedInputChange,
		handleBreedSearchKeyDown,
		handleCustomBreedInputKeyDown,
	} = usePetBreedSelector();

	return (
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
										<AppFieldLabel htmlFor="new-breed-input" className="pl-2">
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
	);
}
