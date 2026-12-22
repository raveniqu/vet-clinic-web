import {
	Dot,
	ExternalLink,
	Info,
	PawPrint,
	Search,
	UserRoundCheck,
	UserRoundPlus,
} from "lucide-react";
import { usePetPrimaryInfo } from "#/client/features/pets/hooks/use-pet-primary-info";
import {
	AppFieldError,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppComboboxInput,
	AppInput,
} from "#/client/shared/components/app-input-group";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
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
	ComboboxItem,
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
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";

export function PetPrimaryInfoField() {
	const {
		isEdit,
		isOwnerLocked,
		hasOwnerChanged,
		petName,
		petNameError,
		handlePetNameChange,
		owners,
		totalOwners,
		isLoadingOwners,
		isOwnersError,
		setSearchQuery,
		selectedOwner,
		selectedOwnerSummary,
		ownerError,
		handleSelectOwner,
		handleClearOwner,
		openNewOwnerModal,
		getOwnerLabel,
		isOwnerEqualToValue,
	} = usePetPrimaryInfo();

	const isMobile = useIsMobile();

	return (
		<AppFieldSet>
			<AppFieldLegend>
				<PawPrint aria-hidden="true" />
				<span>ข้อมูลสัตว์เลี้ยงและเจ้าของ</span>
			</AppFieldLegend>

			<Field data-invalid={Boolean(petNameError)} className="gap-2">
				<AppFieldLabel htmlFor="pet-name">
					<span>ชื่อสัตว์เลี้ยง</span>
					<span className="font-bold text-destructive">*</span>
				</AppFieldLabel>
				<AppInput
					id="pet-name"
					value={petName}
					onChange={handlePetNameChange}
					placeholder="เช่น ลัคกี้, โมจิ, ไมโล"
					className="placeholder:text-sm"
					aria-invalid={Boolean(petNameError)}
					aria-describedby={petNameError ? "pet-name-error" : undefined}
				/>
				{petNameError ? (
					<AppFieldError id="pet-name-error">{petNameError}</AppFieldError>
				) : null}
			</Field>

			<Field data-invalid={Boolean(ownerError)} className="gap-2">
				<AppFieldLabel htmlFor="pet-owner-search-input">
					<span>เลือกเจ้าของสัตว์เลี้ยง</span>
					<span className="font-bold text-destructive">*</span>
				</AppFieldLabel>

				{selectedOwnerSummary ? (
					<Item
						variant="outline"
						className="gap-4 border-primary/30 bg-primary/5"
					>
						<ItemMedia
							variant="icon"
							className="size-8 rounded-full bg-primary/10 text-primary"
						>
							<UserRoundCheck aria-hidden="true" />
						</ItemMedia>
						<ItemContent>
							<ItemTitle className="text-base">
								{selectedOwnerSummary.displayName}
							</ItemTitle>
							<ItemDescription className="text-xs">
								โทร: {formatPhoneNumber(selectedOwnerSummary.phoneNumber)}
							</ItemDescription>
						</ItemContent>
						{!isOwnerLocked ? (
							<ItemActions>
								<Button
									type="button"
									variant="link"
									size="sm"
									onClick={handleClearOwner}
								>
									เปลี่ยน
								</Button>
							</ItemActions>
						) : null}
					</Item>
				) : (
					<div className="flex items-center gap-2">
						<Combobox<OwnerListItem>
							items={owners}
							value={selectedOwner}
							filter={null}
							onInputValueChange={setSearchQuery}
							onValueChange={handleSelectOwner}
							itemToStringLabel={getOwnerLabel}
							isItemEqualToValue={isOwnerEqualToValue}
						>
							<AppComboboxInput
								id="pet-owner-search-input"
								placeholder="ค้นหาเจ้าของจากชื่อ, เบอร์โทร หรือรหัสลูกค้า..."
								showClear
								showTrigger={false}
								className="flex-1 **:placeholder:text-sm"
								aria-invalid={Boolean(ownerError)}
								aria-describedby={ownerError ? "pet-owner-error" : undefined}
							>
								<InputGroupAddon align="inline-start">
									<Search
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
								</InputGroupAddon>
							</AppComboboxInput>

							<ComboboxContent
								align="start"
								className="z-50 w-(--anchor-width) bg-popover/95 backdrop-blur-md"
							>
								<ComboboxList>
									<ComboboxEmpty className="py-6 text-center text-sm text-muted-foreground">
										{isLoadingOwners
											? "กำลังค้นหาข้อมูลเจ้าของสัตว์เลี้ยง..."
											: isOwnersError
												? "ไม่สามารถโหลดรายชื่อเจ้าของสัตว์เลี้ยงได้"
												: "ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงในระบบ"}
									</ComboboxEmpty>
									<ComboboxCollection>
										{(owner: OwnerListItem) => (
											<ComboboxItem
												key={owner.ownerId}
												value={owner}
												className="gap-2"
											>
												<div className="flex flex-col">
													<span className="font-medium text-foreground">
														{getOwnerLabel(owner)}
													</span>
													<span className="flex flex-col items-start text-sm text-muted-foreground sm:flex-row sm:items-center">
														<span>{formatPhoneNumber(owner.phoneNumber)}</span>
														<Dot
															className="hidden sm:block"
															aria-hidden="true"
														/>
														<span className="hidden sm:block">
															{owner.ownerCode}
														</span>
													</span>
												</div>
											</ComboboxItem>
										)}
									</ComboboxCollection>
								</ComboboxList>
								{totalOwners > owners.length ? (
									<div className="px-3 py-2 text-center text-xs text-muted-foreground">
										แสดง {owners.length} จาก {totalOwners} รายการ — พิมพ์ชื่อ
										เบอร์โทร หรือรหัสลูกค้าเพื่อค้นหาเพิ่มเติม
									</div>
								) : null}
							</ComboboxContent>
						</Combobox>

						{isEdit ? (
							<AppButtonLink
								to="/owners"
								search={{ openAddNewForm: true }}
								target="_blank"
								rel="noopener noreferrer"
								size={isMobile ? "icon" : "default"}
								variant="ghost"
								className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
								onClick={openNewOwnerModal}
							>
								<UserRoundPlus
									data-icon={isMobile ? undefined : "inline-start"}
									aria-hidden="true"
								/>
								<span className="sr-only md:not-sr-only">เจ้าของใหม่</span>
								{!isMobile ? (
									<ExternalLink data-icon="inline-end" aria-hidden="true" />
								) : null}
								<span className="sr-only"> (เปิดในแท็บใหม่)</span>
							</AppButtonLink>
						) : (
							<Button
								type="button"
								size={isMobile ? "icon" : "default"}
								variant="ghost"
								onClick={openNewOwnerModal}
								className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
							>
								<UserRoundPlus
									data-icon={isMobile ? undefined : "inline-start"}
									aria-hidden="true"
								/>
								<span className="sr-only md:not-sr-only">เจ้าของใหม่</span>
							</Button>
						)}
					</div>
				)}

				{hasOwnerChanged ? (
					<Alert className="gap-2">
						<Info aria-hidden="true" />
						<AlertTitle className="leading-relaxed">
							เปลี่ยนเจ้าของสัตว์เลี้ยงหลัก
						</AlertTitle>
						<AlertDescription className="leading-relaxed">
							การเปลี่ยนเจ้าของสัตว์เลี้ยงจะบันทึกประวัติลง Audit Log ของระบบ
						</AlertDescription>
					</Alert>
				) : null}

				{ownerError ? (
					<AppFieldError id="pet-owner-error">{ownerError}</AppFieldError>
				) : null}
			</Field>
		</AppFieldSet>
	);
}
