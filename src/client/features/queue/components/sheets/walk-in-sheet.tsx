import {
	AlertTriangle,
	Check,
	Footprints,
	Search,
	Siren,
	UserPlus,
	X,
} from "lucide-react";
import { useWalkInSheet } from "#/client/features/queue/hooks/use-walk-in-sheet";
import type { PetSpeciesGroup } from "#/client/features/queue/models/queue.model";
import { InfoBadge, WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppInput,
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { AppTabsTrigger } from "#/client/shared/components/app-tabs";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import {
	Tabs,
	TabsContent,
	TabsList,
} from "#/client/shared/shadcn/components/ui/tabs";
import { Textarea } from "#/client/shared/shadcn/components/ui/textarea";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function WalkInSheet() {
	const {
		isOpen,
		setIsOpen,
		mode,
		handleModeChange,
		petSearchInputRef,
		petSearchQuery,
		setPetSearchQuery,
		filteredPetChoices,
		selectedPetId,
		setSelectedPetId,
		quickPetNameRef,
		quickPetName,
		setQuickPetName,
		quickSpeciesGroup,
		setQuickSpeciesGroup,
		speciesSelectItems,
		quickBreedName,
		setQuickBreedName,
		quickOwnerNameRef,
		quickOwnerName,
		setQuickOwnerName,
		quickOwnerContact,
		setQuickOwnerContact,
		priorityLevel,
		handlePriorityChange,
		visitReasonRef,
		visitReason,
		setVisitReason,
		visitReasonPresets,
		applyVisitReasonPreset,
		veterinarianId,
		setVeterinarianId,
		vetSelectItems,
		notes,
		setNotes,
		errors,
		clearFieldError,
		handleSubmit,
	} = useWalkInSheet();

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0">
				<form className="contents" noValidate onSubmit={handleSubmit}>
					<SheetHeader className="p-6 pb-4 text-left">
						<SheetTitle className="flex items-center gap-2 text-base sm:text-lg">
							<UserPlus className="size-5 text-primary" aria-hidden="true" />
							<span>รับคิว Walk-in</span>
						</SheetTitle>
						<SheetDescription className="text-xs leading-relaxed">
							ออกบัตรคิวประจำวันสำหรับลูกค้าที่ไม่ได้นัดหมายล่วงหน้า (ไม่ต้องวัด Vitals
							ในขั้นตอนนี้)
						</SheetDescription>
					</SheetHeader>

					<Separator />

					<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
						<Tabs value={mode} onValueChange={handleModeChange}>
							<TabsList className="w-full">
								<AppTabsTrigger value="EXISTING_PET">
									<span>เลือกจากทะเบียนสัตว์จำลอง</span>
								</AppTabsTrigger>
								<AppTabsTrigger value="QUICK_NEW">
									<span>กรอกลูกค้าใหม่ด่วน</span>
								</AppTabsTrigger>
							</TabsList>

							<TabsContent value="EXISTING_PET" className="pt-4">
								<Field data-invalid={Boolean(errors.selectedPet)}>
									<FieldLabel htmlFor="walkin-pet-search">
										ค้นหาสัตว์เลี้ยงและเจ้าของ
									</FieldLabel>
									<AppInputGroup className="w-full">
										<AppInputGroupInput
											id="walkin-pet-search"
											ref={petSearchInputRef}
											type="search"
											value={petSearchQuery}
											onChange={(event) =>
												setPetSearchQuery(event.target.value)
											}
											placeholder="ค้นหาชื่อสัตว์, รหัส PET-..., ชื่อเจ้าของ หรือเบอร์โทร..."
											aria-invalid={Boolean(errors.selectedPet)}
										/>
										<InputGroupAddon>
											<Search
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
										</InputGroupAddon>
										{petSearchQuery ? (
											<InputGroupAddon align="inline-end">
												<InputGroupButton
													type="button"
													size="icon-xs"
													variant="ghost"
													aria-label="ล้างคำค้นหาสัตว์เลี้ยง"
													onClick={() => {
														setPetSearchQuery("");
														petSearchInputRef.current?.focus();
													}}
												>
													<X aria-hidden="true" />
												</InputGroupButton>
											</InputGroupAddon>
										) : null}
									</AppInputGroup>

									{filteredPetChoices.length > 0 ? (
										<ItemGroup className="max-h-56 gap-2 overflow-y-auto pr-1">
											{filteredPetChoices.map((pet) => {
												const isSelected = pet.petId === selectedPetId;
												return (
													<Item
														key={pet.petId}
														size="sm"
														variant={isSelected ? "muted" : "outline"}
														className={
															pet.isDisabled
																? "cursor-not-allowed text-left opacity-60"
																: isSelected
																	? "cursor-pointer bg-primary/10 text-left"
																	: "cursor-pointer text-left hover:bg-muted/60"
														}
														render={
															<button
																type="button"
																disabled={pet.isDisabled}
																onClick={() => {
																	if (pet.isDisabled) return;
																	setSelectedPetId(pet.petId);
																	clearFieldError("selectedPet");
																}}
															/>
														}
													>
														<ItemMedia variant="icon">
															<AppSpeciesIcon
																code={pet.speciesGroup}
																className="size-5 text-primary"
															/>
														</ItemMedia>
														<ItemContent>
															<ItemTitle>
																<span>{pet.petName}</span>
																<span className="text-xs font-normal text-muted-foreground">
																	({pet.speciesName} · {pet.breedName})
																</span>
															</ItemTitle>
															<ItemDescription className="text-xs">
																{pet.ownerName} ·{" "}
																{formatPhoneNumber(pet.ownerContact)}
															</ItemDescription>
														</ItemContent>
														<ItemActions>
															{pet.availability === "IN_QUEUE" &&
															pet.availabilityBadgeLabel ? (
																<WarningBadge>
																	{pet.availabilityBadgeLabel}
																</WarningBadge>
															) : null}
															{pet.availability === "HAS_APPOINTMENT" &&
															pet.availabilityBadgeLabel ? (
																<InfoBadge>
																	{pet.availabilityBadgeLabel}
																</InfoBadge>
															) : null}
															{isSelected && !pet.isDisabled ? (
																<Check
																	className="size-4 text-primary"
																	aria-hidden="true"
																/>
															) : null}
														</ItemActions>
													</Item>
												);
											})}
										</ItemGroup>
									) : (
										<Empty className="p-4">
											<EmptyHeader>
												<EmptyMedia variant="icon">
													<Search aria-hidden="true" />
												</EmptyMedia>
												<EmptyTitle className="text-sm">
													ไม่พบสัตว์เลี้ยงที่ค้นหา
												</EmptyTitle>
												<EmptyDescription className="text-xs">
													สลับไปที่แท็บ "กรอกลูกค้าใหม่ด่วน" เพื่อออกคิวใหม่ทันที
												</EmptyDescription>
											</EmptyHeader>
										</Empty>
									)}

									{errors.selectedPet ? (
										<FieldError>{errors.selectedPet}</FieldError>
									) : null}
								</Field>
							</TabsContent>

							<TabsContent value="QUICK_NEW" className="pt-4">
								<FieldGroup className="gap-4">
									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<Field data-invalid={Boolean(errors.quickPetName)}>
											<FieldLabel htmlFor="walkin-quick-pet-name">
												ชื่อสัตว์เลี้ยง *
											</FieldLabel>
											<AppInput
												id="walkin-quick-pet-name"
												ref={quickPetNameRef}
												value={quickPetName}
												aria-invalid={Boolean(errors.quickPetName)}
												aria-describedby={
													errors.quickPetName
														? "walkin-quick-pet-name-error"
														: undefined
												}
												placeholder="เช่น ไข่ตุ๋น"
												onChange={(event) => {
													setQuickPetName(event.target.value);
													clearFieldError("quickPetName");
												}}
											/>
											{errors.quickPetName ? (
												<FieldError id="walkin-quick-pet-name-error">
													{errors.quickPetName}
												</FieldError>
											) : null}
										</Field>

										<Field>
											<FieldLabel htmlFor="walkin-quick-species">
												ชนิดสัตว์
											</FieldLabel>
											<Select
												items={speciesSelectItems}
												value={quickSpeciesGroup}
												onValueChange={(value) => {
													if (value) {
														setQuickSpeciesGroup(value as PetSpeciesGroup);
													}
												}}
											>
												<AppSelectTrigger
													id="walkin-quick-species"
													className="w-full"
												>
													<SelectValue />
												</AppSelectTrigger>
												<AppSelectContent align="start">
													<SelectGroup>
														{speciesSelectItems.map((item) => (
															<SelectItem key={item.value} value={item.value}>
																{item.label}
															</SelectItem>
														))}
													</SelectGroup>
												</AppSelectContent>
											</Select>
										</Field>
									</div>

									<Field>
										<FieldLabel htmlFor="walkin-quick-breed">
											สายพันธุ์ (ไม่บังคับ)
										</FieldLabel>
										<AppInput
											id="walkin-quick-breed"
											value={quickBreedName}
											placeholder="เช่น พันธุ์ผสม / ชิสุ"
											onChange={(event) =>
												setQuickBreedName(event.target.value)
											}
										/>
									</Field>

									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<Field data-invalid={Boolean(errors.quickOwnerName)}>
											<FieldLabel htmlFor="walkin-quick-owner-name">
												ชื่อเจ้าของสัตว์ *
											</FieldLabel>
											<AppInput
												id="walkin-quick-owner-name"
												ref={quickOwnerNameRef}
												value={quickOwnerName}
												aria-invalid={Boolean(errors.quickOwnerName)}
												aria-describedby={
													errors.quickOwnerName
														? "walkin-quick-owner-name-error"
														: undefined
												}
												placeholder="เช่น คุณสมชาย ใจดี"
												onChange={(event) => {
													setQuickOwnerName(event.target.value);
													clearFieldError("quickOwnerName");
												}}
											/>
											{errors.quickOwnerName ? (
												<FieldError id="walkin-quick-owner-name-error">
													{errors.quickOwnerName}
												</FieldError>
											) : null}
										</Field>

										<Field>
											<FieldLabel htmlFor="walkin-quick-owner-phone">
												เบอร์โทรศัพท์ติดต่อ
											</FieldLabel>
											<AppInput
												id="walkin-quick-owner-phone"
												type="tel"
												inputMode="tel"
												value={quickOwnerContact}
												placeholder="เช่น 0812345678"
												onChange={(event) =>
													setQuickOwnerContact(event.target.value)
												}
											/>
										</Field>
									</div>
								</FieldGroup>
							</TabsContent>
						</Tabs>

						<Separator />

						<FieldGroup className="gap-5">
							<FieldSet>
								<FieldLegend variant="label" id="walkin-priority-legend">
									ระดับความเร่งด่วน
								</FieldLegend>
								<FieldDescription className="text-xs">
									เคสเร่งด่วนและฉุกเฉินจะถูกดันขึ้นบนสุดของคอลัมน์รอเรียกคิวโดยอัตโนมัติ
								</FieldDescription>
								<ToggleGroup
									aria-labelledby="walkin-priority-legend"
									value={[priorityLevel]}
									onValueChange={handlePriorityChange}
									spacing={2}
									className="flex-wrap"
									size="sm"
								>
									<AppToggleGroupItem value="NORMAL">
										<Footprints aria-hidden="true" />
										<span>ปกติ</span>
									</AppToggleGroupItem>
									<AppToggleGroupItem value="URGENT">
										<AlertTriangle aria-hidden="true" />
										<span>เร่งด่วน</span>
									</AppToggleGroupItem>
									<AppToggleGroupItem value="EMERGENCY">
										<Siren aria-hidden="true" />
										<span>ฉุกเฉิน</span>
									</AppToggleGroupItem>
								</ToggleGroup>
							</FieldSet>

							<Field data-invalid={Boolean(errors.visitReason)}>
								<FieldContent>
									<FieldLabel htmlFor="walkin-visit-reason">
										อาการเบื้องต้น / บริการที่ต้องการ *
									</FieldLabel>
									<div className="flex flex-wrap gap-1.5">
										{visitReasonPresets.map((preset) => (
											<Button
												key={preset}
												type="button"
												size="xs"
												variant="outline"
												className="rounded-full"
												onClick={() => applyVisitReasonPreset(preset)}
											>
												{preset}
											</Button>
										))}
									</div>
								</FieldContent>
								<Textarea
									id="walkin-visit-reason"
									ref={visitReasonRef}
									value={visitReason}
									aria-invalid={Boolean(errors.visitReason)}
									aria-describedby={
										errors.visitReason ? "walkin-visit-reason-error" : undefined
									}
									placeholder="ระบุอาการที่พบ เช่น ซึมไม่กินอาหาร มีไข้ หรือมารับวัคซีนประจำปี..."
									onChange={(event) => {
										setVisitReason(event.target.value);
										clearFieldError("visitReason");
									}}
								/>
								{errors.visitReason ? (
									<FieldError id="walkin-visit-reason-error">
										{errors.visitReason}
									</FieldError>
								) : null}
							</Field>

							<Field>
								<FieldLabel htmlFor="walkin-vet-select">
									สัตวแพทย์ที่รับเคส
								</FieldLabel>
								<Select
									items={vetSelectItems}
									value={veterinarianId}
									onValueChange={(value) =>
										setVeterinarianId(value ?? "UNASSIGNED")
									}
								>
									<AppSelectTrigger id="walkin-vet-select" className="w-full">
										<SelectValue />
									</AppSelectTrigger>
									<AppSelectContent align="start">
										<SelectGroup>
											{vetSelectItems.map((vet) => (
												<SelectItem key={vet.value} value={vet.value}>
													{vet.label}
												</SelectItem>
											))}
										</SelectGroup>
									</AppSelectContent>
								</Select>
							</Field>

							<Field>
								<FieldLabel htmlFor="walkin-notes">
									หมายเหตุหน้าเคาน์เตอร์ (ไม่บังคับ)
								</FieldLabel>
								<Textarea
									id="walkin-notes"
									value={notes}
									placeholder="บันทึกเพิ่มเติมสำหรับสัตวแพทย์หรือผู้ช่วย..."
									onChange={(event) => setNotes(event.target.value)}
								/>
							</Field>
						</FieldGroup>
					</div>

					<Separator />

					<SheetFooter className="flex-row items-center justify-end gap-2 p-4">
						<Button
							type="button"
							variant="outline"
							onClick={() => setIsOpen(false)}
						>
							ยกเลิก
						</Button>
						<Button type="submit">ออกเลขคิว Walk-in</Button>
					</SheetFooter>
				</form>
			</AppSheetContent>
		</Sheet>
	);
}
