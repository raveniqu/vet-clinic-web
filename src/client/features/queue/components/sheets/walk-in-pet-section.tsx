import {
	AlertTriangle,
	CalendarCheck,
	ClockAlert,
	PawPrint,
	Plus,
	Search,
	UserRoundPlus,
} from "lucide-react";
import { useWalkInPetSection } from "#/client/features/queue/hooks/use-walk-in-pet-section";
import { formatThaiShortTime } from "#/client/features/queue/models/queue.helpers";
import type {
	WalkInLookupGroup,
	WalkInLookupOption,
} from "#/client/features/queue/models/walk-in.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { AppComboboxInput } from "#/client/shared/components/app-input-group";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
} from "#/client/shared/shadcn/components/ui/combobox";
import { Field } from "#/client/shared/shadcn/components/ui/field";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function WalkInPetSection() {
	const {
		searchQuery,
		lookupGroups,
		selectedPetSummary,
		selectedPetSafetyNotice,
		selectedPetAppointment,
		selectedPetActiveQueue,
		selectedPetUnavailableLabel,
		overrideAppointmentGuard,
		selectedPetError,
		handleComboboxInputChange,
		handleComboboxSelect,
		getLookupOptionLabel,
		isLookupOptionEqual,
		handleOpenNewClientModal,
		handleClearSelectedPet,
		handleAddPetForSelectedOwner,
		handleCheckInAppointment,
		handleUnlockAppointmentWalkIn,
		handleOpenExistingQueue,
	} = useWalkInPetSection();

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<PawPrint aria-hidden="true" />
				<span>1. สัตว์เลี้ยงและเจ้าของ</span>
				<span className="font-bold text-destructive">*</span>
			</AppFieldLegend>

			{selectedPetSummary ? (
				<div className="flex flex-col gap-4">
					<Item variant="outline" className="gap-4 bg-primary/5">
						<ItemMedia variant="icon">
							<AppSpeciesIcon
								code={selectedPetSummary.speciesGroup}
								className="size-5 text-primary"
							/>
						</ItemMedia>
						<ItemContent className="gap-2">
							<ItemTitle className="flex-wrap">
								<span className="font-bold">{selectedPetSummary.petName}</span>
								<span className="text-sm font-normal text-muted-foreground">
									({selectedPetSummary.speciesName} ·{" "}
									{selectedPetSummary.breedName})
								</span>
								<InfoBadge>{selectedPetSummary.petCode}</InfoBadge>
								{selectedPetSummary.registrationCompleteness ===
								"EMERGENCY_MINIMAL" ? (
									<WarningBadge>ข้อมูลฉุกเฉินชั่วคราว</WarningBadge>
								) : null}
							</ItemTitle>
							<ItemDescription>
								เจ้าของ: {selectedPetSummary.ownerName} ·{" "}
								{formatPhoneNumber(selectedPetSummary.ownerContact)}
							</ItemDescription>
						</ItemContent>
						<ItemActions className="flex flex-wrap items-center">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleAddPetForSelectedOwner}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มสัตว์อีกตัว</span>
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleClearSelectedPet}
							>
								เปลี่ยน
							</Button>
						</ItemActions>
					</Item>

					{selectedPetSafetyNotice ? (
						<Alert className="gap-2 rounded-2xl has-[>svg]:gap-x-4">
							<AlertTriangle className="text-warning" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								ข้อควรระวังจากประวัติสัตว์เลี้ยง
							</AlertTitle>
							<AlertDescription className="text-sm leading-relaxed">
								{selectedPetSafetyNotice}
							</AlertDescription>
						</Alert>
					) : null}

					{selectedPetUnavailableLabel ? (
						<Alert
							variant="destructive"
							className="gap-2 rounded-2xl has-[>svg]:gap-x-4"
						>
							<AlertTriangle className="size-4" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								ไม่สามารถเปิดคิวให้ {selectedPetSummary.petName} ได้
							</AlertTitle>
							<AlertDescription className="mt-2 text-sm leading-relaxed">
								สถานะในทะเบียนปัจจุบันคือ &ldquo;{selectedPetUnavailableLabel}
								&rdquo; กรุณาเปลี่ยนเลือกสัตว์เลี้ยงตัวอื่น
							</AlertDescription>
						</Alert>
					) : null}

					{selectedPetActiveQueue ? (
						<Alert className="gap-2 rounded-2xl bg-warning/10 has-[>svg]:gap-x-4">
							<ClockAlert className="size-4 text-warning" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								{selectedPetSummary.petName} อยู่ในคิว{" "}
								{selectedPetActiveQueue.queueNumber} แล้ว
							</AlertTitle>
							<AlertDescription className="mt-2 flex flex-col gap-4 text-sm leading-relaxed">
								<span>
									ไม่สามารถออกคิว Walk-in ซ้ำในวันเดียวกันได้
									หากต้องการดูหรือจัดการคิวเดิมให้เปิดจากหน้าต่างรายละเอียดคิว
								</span>
								<div className="flex flex-wrap items-center gap-2">
									<Button
										type="button"
										size="sm"
										variant="outline"
										onClick={() =>
											handleOpenExistingQueue(
												selectedPetActiveQueue.queueEntryId,
											)
										}
									>
										<span>ดูข้อมูลคิว {selectedPetActiveQueue.queueNumber}</span>
									</Button>
									<Button
										type="button"
										size="sm"
										variant="ghost"
										onClick={handleClearSelectedPet}
									>
										<span>เลือกสัตว์ตัวอื่น</span>
									</Button>
								</div>
							</AlertDescription>
						</Alert>
					) : null}

					{selectedPetAppointment && !selectedPetActiveQueue ? (
						<Alert className="gap-2 rounded-2xl bg-primary/5 has-[>svg]:gap-x-4">
							<CalendarCheck className="text-primary" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								{selectedPetSummary.petName} มีนัดหมายวันนี้เวลา{" "}
								{formatThaiShortTime(selectedPetAppointment.scheduledStartAt)}{" "}
								น.
							</AlertTitle>
							<AlertDescription className="mt-2 flex flex-col gap-4 text-sm leading-relaxed">
								<span>
									รหัสนัด {selectedPetAppointment.appointmentNumber} —{" "}
									{selectedPetAppointment.appointmentReason}
								</span>
								{!overrideAppointmentGuard ? (
									<div className="flex flex-wrap items-center gap-2">
										<Button
											type="button"
											size="sm"
											onClick={() =>
												handleCheckInAppointment(
													selectedPetAppointment.appointmentId,
												)
											}
										>
											<CalendarCheck
												data-icon="inline-start"
												aria-hidden="true"
											/>
											<span>
												เช็คอินตามนัดนี้เลย (
												{selectedPetAppointment.appointmentNumber})
											</span>
										</Button>
										<Button
											type="button"
											size="sm"
											variant="outline"
											onClick={handleUnlockAppointmentWalkIn}
										>
											<span>เปิดเป็นคิว Walk-in แยกแทน</span>
										</Button>
									</div>
								) : (
									<span className="font-medium text-primary">
										ยืนยันเปิดคิว Walk-in แยกจากนัดหมายแล้ว — กรุณาระบุอาการในข้อ 2
										ด้านล่าง
									</span>
								)}
							</AlertDescription>
						</Alert>
					) : null}
				</div>
			) : (
				<Field data-invalid={Boolean(selectedPetError)} className="gap-2">
					<AppFieldLabel htmlFor="walkin-pet-combobox" className="text-sm">
						ค้นหาสัตว์เลี้ยง หรือเพิ่มลูกค้าใหม่เข้าระบบ
					</AppFieldLabel>

					<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
						<div className="min-w-0 flex-1">
							<Combobox<WalkInLookupOption>
								items={lookupGroups}
								filteredItems={lookupGroups}
								filter={null}
								value={null}
								inputValue={searchQuery}
								onInputValueChange={handleComboboxInputChange}
								onValueChange={handleComboboxSelect}
								itemToStringLabel={getLookupOptionLabel}
								isItemEqualToValue={isLookupOptionEqual}
							>
								<AppComboboxInput
									id="walkin-pet-combobox"
									placeholder="คลิกหรือพิมพ์ชื่อสัตว์, รหัส PET-..., เจ้าของ หรือเบอร์โทร..."
									showClear={searchQuery.length > 0}
								>
									<InputGroupAddon align="inline-start">
										<Search
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</InputGroupAddon>
								</AppComboboxInput>

								<ComboboxContent>
									<ComboboxList>
										<ComboboxEmpty className="px-4 py-6 text-center text-sm text-muted-foreground">
											ไม่พบข้อมูลที่ตรงกับคำค้นหา กด &ldquo;+ ลูกค้าใหม่&rdquo;
											ด้านขวาได้เลย
										</ComboboxEmpty>
										<ComboboxCollection>
											{(group: WalkInLookupGroup) => (
												<ComboboxGroup key={group.value} items={group.items}>
													<ComboboxLabel className="px-4 py-2 text-xs font-semibold text-muted-foreground">
														{group.label}
													</ComboboxLabel>
													<ComboboxCollection>
														{(option: WalkInLookupOption) => {
															if (option.kind === "PET") {
																const { petResult } = option;
																return (
																	<ComboboxItem
																		key={option.key}
																		value={option}
																		disabled={petResult.isDisabledInCombobox}
																		className="items-start gap-4 py-2"
																	>
																		<div className="shrink-0">
																			<AppSpeciesIcon
																				code={petResult.pet.speciesGroup}
																				className="size-4 text-primary"
																			/>
																		</div>
																		<div className="flex min-w-0 flex-1 flex-col">
																			<div className="flex flex-wrap items-center gap-2">
																				<span className="text-sm font-semibold">
																					{petResult.pet.petName}
																				</span>
																				<span className="text-sm text-muted-foreground">
																					({petResult.pet.speciesName} ·{" "}
																					{petResult.pet.breedName})
																				</span>
																				{petResult.badgeLabel ? (
																					petResult.badgeTone === "warning" ? (
																						<WarningBadge>
																							{petResult.badgeLabel}
																						</WarningBadge>
																					) : petResult.badgeTone === "info" ? (
																						<InfoBadge>
																							{petResult.badgeLabel}
																						</InfoBadge>
																					) : petResult.badgeTone ===
																						"negative" ? (
																						<NegativeBadge>
																							{petResult.badgeLabel}
																						</NegativeBadge>
																					) : (
																						<GhostBadge>
																							{petResult.badgeLabel}
																						</GhostBadge>
																					)
																				) : null}
																			</div>
																			<span className="text-sm text-muted-foreground">
																				{petResult.pet.petCode} · เจ้าของ:{" "}
																				{petResult.owner.displayName} ·{" "}
																				{formatPhoneNumber(
																					petResult.owner.phoneNumber,
																				)}
																			</span>
																		</div>
																	</ComboboxItem>
																);
															}

															const { ownerResult } = option;
															return (
																<ComboboxItem
																	key={option.key}
																	value={option}
																	className="items-center gap-4 py-2"
																>
																	<UserRoundPlus
																		className="size-4 shrink-0 text-primary"
																		aria-hidden="true"
																	/>
																	<div className="flex min-w-0 flex-1 flex-col">
																		<div className="flex flex-wrap items-center gap-2">
																			<span className="text-sm font-semibold">
																				เพิ่มสัตว์ใหม่ให้{" "}
																				{ownerResult.owner.displayName}
																			</span>
																			<InfoBadge>
																				{ownerResult.owner.ownerCode}
																			</InfoBadge>
																		</div>
																		<span className="text-sm text-muted-foreground">
																			โทร:{" "}
																			{formatPhoneNumber(
																				ownerResult.owner.phoneNumber,
																			)}{" "}
																			· สัตว์เดิม {ownerResult.petCount} ตัว
																		</span>
																	</div>
																</ComboboxItem>
															);
														}}
													</ComboboxCollection>
												</ComboboxGroup>
											)}
										</ComboboxCollection>
									</ComboboxList>
								</ComboboxContent>
							</Combobox>
						</div>

						<Button
							type="button"
							variant="outline"
							className="shrink-0"
							onClick={handleOpenNewClientModal}
						>
							<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
							<span>+ ลูกค้าใหม่</span>
						</Button>
					</div>

					<AppFieldDescription className="text-xs leading-relaxed">
						คลิกที่ช่องเพื่อเลือกจากทะเบียน หรือกด &ldquo;+ ลูกค้าใหม่&rdquo;
						เพื่อเปิดหน้าต่างลงทะเบียน
					</AppFieldDescription>

					{selectedPetError ? (
						<AppFieldError>{selectedPetError}</AppFieldError>
					) : null}
				</Field>
			)}
		</AppFieldSet>
	);
}
