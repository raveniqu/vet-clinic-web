import {
	ArrowLeft,
	Cat,
	ChevronsUpDown,
	Dog,
	Loader2,
	Plus,
	Search,
} from "lucide-react";
import { usePetSpeciesSelector } from "#/client/features/pets/hooks/use-pet-species-selector";
import { AppAlert } from "#/client/shared/components/app-alert";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import {
	AppFieldLabel,
	AppFieldTitle,
} from "#/client/shared/components/app-field";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatSpeciesDisplayLabel } from "#/client/shared/helpers/pet-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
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
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function PetSpeciesSelector() {
	const isMobile = useIsMobile();
	const {
		hasSpeciesChanged,
		initialSpeciesLabel,
		speciesId,
		dogSpeciesId,
		catSpeciesId,
		selectedSpecies,
		selectedSpeciesLabel,
		isLoadingSpecies,
		isCreatingSpecies,
		isExoticMode,
		isExoticPopoverOpen,
		setIsExoticPopoverOpen,
		exoticSearchQuery,
		filteredExoticSpecies,
		isAddingNewSpeciesInline,
		newSpeciesName,
		handleSelectSpecies,
		handleEnterExoticMode,
		handleLeaveExoticMode,
		handleCreateCustomSpecies,
		handleStartAddNewSpecies,
		handleCancelNewSpeciesInline,
		handleExoticSearchChange,
		handleNewSpeciesNameChange,
		handleExoticSearchKeyDown,
		handleNewSpeciesNameKeyDown,
	} = usePetSpeciesSelector();

	return (
		<Field className="gap-2">
			<AppFieldLabel>
				<span>ชนิดสัตว์</span>
				<span className="font-bold text-destructive">*</span>
			</AppFieldLabel>

			{!isExoticMode ? (
				<FieldContent className="flex flex-col gap-2">
					<AppRadioGroup
						columns={1}
						value={String(speciesId)}
						onValueChange={(value) => handleSelectSpecies(Number(value))}
						className="md:grid-cols-2"
					>
						<AppRadioCard
							id="species-dog"
							value={String(dogSpeciesId)}
							title="สุนัข"
							icon={Dog}
							className="h-18"
							titleClassName="md:text-base"
						/>
						<AppRadioCard
							id="species-cat"
							value={String(catSpeciesId)}
							title="แมว"
							icon={Cat}
							className="h-18"
							titleClassName="md:text-base"
						/>
					</AppRadioGroup>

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
									className="h-18 gap-3 rounded-xl border-primary/30 bg-primary/5 px-4 py-6"
								/>
							}
						>
							<span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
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
									onValueChange={(value) => handleSelectSpecies(Number(value))}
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
												disabled={!newSpeciesName.trim() || isCreatingSpecies}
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
				<AppAlert
					alertType="info"
					title={
						<span>
							เปลี่ยนชนิดสัตว์เลี้ยง{" "}
							{initialSpeciesLabel ? ` (เดิม: ${initialSpeciesLabel})` : ""}
						</span>
					}
					description="การเปลี่ยนชนิดสัตว์จะล้างค่าสายพันธุ์เดิม และอาจส่งผลต่อเกณฑ์วัคซีนหรือเวชระเบียน"
				/>
			) : null}
		</Field>
	);
}
