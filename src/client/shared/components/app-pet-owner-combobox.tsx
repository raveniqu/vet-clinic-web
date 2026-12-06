import { Dot, Search, UserRoundPlus } from "lucide-react";
import type { ReactNode } from "react";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import type {
	PetOwnerLookupGroup,
	PetOwnerLookupOption,
	UsePetOwnerComboboxReturn,
} from "#/client/shared/hooks/use-pet-owner-combobox";
import {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
} from "../shadcn/components/ui/combobox";
import { Field } from "../shadcn/components/ui/field";
import { InputGroupAddon } from "../shadcn/components/ui/input-group";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "./app-badge";
import { AppFieldDescription, AppFieldError, AppFieldLabel } from "./app-field";
import { AppComboboxInput } from "./app-input-group";
import { AppSpeciesIcon } from "./app-species-icon";

export interface AppPetOwnerComboboxProps {
	id: string;
	label: string;
	placeholder?: string;
	emptyMessage?: string;
	description?: string;
	error?: string | null;
	controller: UsePetOwnerComboboxReturn;
	actions?: ReactNode;
}

export function AppPetOwnerCombobox({
	id,
	label,
	placeholder = "คลิกหรือพิมพ์ชื่อสัตว์, รหัส, เจ้าของ หรือเบอร์โทร...",
	emptyMessage = "ไม่พบข้อมูลที่ตรงกับคำค้นหา",
	description,
	error,
	controller,
	actions,
}: AppPetOwnerComboboxProps) {
	const {
		searchQuery,
		hasSearchQuery,
		lookupGroups,
		handleComboboxInputChange,
		handleComboboxSelect,
		getLookupOptionLabel,
		isLookupOptionEqual,
	} = controller;

	return (
		<Field data-invalid={Boolean(error)} className="gap-2">
			<AppFieldLabel htmlFor={id} className="text-sm">
				{label}
			</AppFieldLabel>

			<div className="flex gap-2 sm:flex-row sm:items-center">
				<div className="min-w-0 flex-1">
					<Combobox<PetOwnerLookupOption>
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
							id={id}
							placeholder={placeholder}
							showClear={hasSearchQuery}
						>
							<InputGroupAddon align="inline-start">
								<Search
									className="size-4 text-muted-foreground"
									aria-hidden="true"
								/>
							</InputGroupAddon>
						</AppComboboxInput>

						<ComboboxContent className="w-fit">
							<ComboboxList>
								<ComboboxEmpty className="px-4 py-6 text-center text-sm leading-relaxed text-muted-foreground">
									{emptyMessage}
								</ComboboxEmpty>
								<ComboboxCollection>
									{(group: PetOwnerLookupGroup) => (
										<ComboboxGroup key={group.value} items={group.items}>
											<ComboboxLabel className="px-4 py-2 text-xs font-semibold text-muted-foreground">
												{group.label}
											</ComboboxLabel>
											<ComboboxCollection>
												{(option: PetOwnerLookupOption) => {
													if (option.kind === "PET") {
														const { petItem } = option;
														return (
															<ComboboxItem
																key={option.key}
																value={option}
																disabled={petItem.disabled}
																className="items-start gap-4 py-2"
															>
																<div className="shrink-0">
																	<AppSpeciesIcon
																		code={petItem.speciesGroup}
																		className="size-4 text-primary"
																	/>
																</div>
																<div className="flex min-w-0 flex-1 flex-col">
																	<div className="flex flex-wrap items-center gap-2">
																		<span className="text-sm font-semibold">
																			{petItem.petName}
																		</span>
																		<span className="text-sm text-muted-foreground">
																			({petItem.speciesName} ·{" "}
																			{petItem.breedName})
																		</span>
																		{petItem.badgeLabel ? (
																			petItem.badgeTone === "warning" ? (
																				<WarningBadge>
																					{petItem.badgeLabel}
																				</WarningBadge>
																			) : petItem.badgeTone === "info" ? (
																				<InfoBadge>
																					{petItem.badgeLabel}
																				</InfoBadge>
																			) : petItem.badgeTone === "negative" ? (
																				<NegativeBadge>
																					{petItem.badgeLabel}
																				</NegativeBadge>
																			) : (
																				<GhostBadge>
																					{petItem.badgeLabel}
																				</GhostBadge>
																			)
																		) : null}
																	</div>
																	<div className="flex items-center text-xs text-muted-foreground">
																		{petItem.ownerDisplayName}
																		<Dot />
																		{formatPhoneNumber(
																			petItem.ownerPhoneNumber,
																		)}
																	</div>
																</div>
															</ComboboxItem>
														);
													}

													const { ownerItem } = option;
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
																		เพิ่มสัตว์ใหม่ให้ {ownerItem.displayName}
																	</span>
																	<InfoBadge>{ownerItem.ownerCode}</InfoBadge>
																</div>
																<span className="text-sm text-muted-foreground">
																	โทร:{" "}
																	{formatPhoneNumber(ownerItem.phoneNumber)} ·{" "}
																	สัตว์เดิม {ownerItem.petCount} ตัว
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

				{actions ? (
					<div className="flex shrink-0 flex-wrap items-center gap-2">
						{actions}
					</div>
				) : null}
			</div>

			{description ? (
				<AppFieldDescription className="text-xs leading-relaxed">
					{description}
				</AppFieldDescription>
			) : null}

			{error ? <AppFieldError>{error}</AppFieldError> : null}
		</Field>
	);
}
