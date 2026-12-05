import { useCallback, useMemo, useState } from "react";

export type PetOwnerBadgeTone = "warning" | "info" | "negative" | "ghost";

export interface PetOwnerComboboxPetItem {
	petId: number;
	ownerId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: string;
	breedName: string;
	ownerDisplayName: string;
	ownerCode: string;
	ownerPhoneNumber: string;
	disabled?: boolean;
	badgeLabel?: string | null;
	badgeTone?: PetOwnerBadgeTone | null;
	availabilityOrder?: number;
	extraSearchText?: string;
}

export interface PetOwnerComboboxOwnerItem {
	ownerId: number;
	ownerCode: string;
	displayName: string;
	phoneNumber: string;
	taxId?: string | null;
	petCount: number;
	petNamesPreview: string;
}

export type PetOwnerLookupOption =
	| {
			kind: "PET";
			key: string;
			label: string;
			petItem: PetOwnerComboboxPetItem;
	  }
	| {
			kind: "ADD_PET_FOR_OWNER";
			key: string;
			label: string;
			ownerItem: PetOwnerComboboxOwnerItem;
	  };

export type PetOwnerLookupGroup = {
	value: string;
	label: string;
	items: readonly PetOwnerLookupOption[];
};

export interface UsePetOwnerComboboxOptions {
	pets: readonly PetOwnerComboboxPetItem[];
	owners: readonly PetOwnerComboboxOwnerItem[];
	searchQuery?: string;
	onSearchQueryChange?: (value: string) => void;
	onSelectPet: (petItem: PetOwnerComboboxPetItem) => void;
	onAddPetForOwner?: (ownerId: number) => void;
	petsGroupTitle?: string;
	ownersGroupTitle?: string;
}

export interface UsePetOwnerComboboxReturn {
	searchQuery: string;
	hasSearchQuery: boolean;
	lookupGroups: readonly PetOwnerLookupGroup[];
	handleComboboxInputChange: (
		nextValue: string,
		details: { reason?: string },
	) => void;
	handleComboboxSelect: (option: PetOwnerLookupOption | null) => void;
	getLookupOptionLabel: (option: PetOwnerLookupOption) => string;
	isLookupOptionEqual: (
		itemValue: PetOwnerLookupOption,
		value: PetOwnerLookupOption,
	) => boolean;
}

export function buildPetOwnerLookupGroups({
	pets,
	owners,
	searchQuery,
	includeAddPetForOwner = true,
	petsGroupTitle = "สัตว์เลี้ยงในทะเบียน",
	ownersGroupTitle = "เพิ่มสัตว์เลี้ยงตัวใหม่ให้เจ้าของเดิม",
}: {
	pets: readonly PetOwnerComboboxPetItem[];
	owners: readonly PetOwnerComboboxOwnerItem[];
	searchQuery: string;
	includeAddPetForOwner?: boolean;
	petsGroupTitle?: string;
	ownersGroupTitle?: string;
}): readonly PetOwnerLookupGroup[] {
	const normalizedQuery = searchQuery.trim().toLowerCase();

	const sortedPets = [...pets].sort(
		(a, b) => (a.availabilityOrder ?? 0) - (b.availabilityOrder ?? 0),
	);

	const filteredPets = normalizedQuery
		? sortedPets.filter((pet) => {
				const haystack = [
					pet.petName,
					pet.petCode,
					pet.speciesName,
					pet.breedName,
					pet.ownerDisplayName,
					pet.ownerCode,
					pet.ownerPhoneNumber,
					pet.extraSearchText ?? "",
				]
					.join(" ")
					.toLowerCase();
				return haystack.includes(normalizedQuery);
			})
		: sortedPets;

	const filteredOwners = includeAddPetForOwner
		? normalizedQuery
			? owners.filter((owner) => {
					const haystack = [
						owner.displayName,
						owner.ownerCode,
						owner.phoneNumber,
						owner.taxId ?? "",
						owner.petNamesPreview,
					]
						.join(" ")
						.toLowerCase();
					return haystack.includes(normalizedQuery);
				})
			: owners
		: [];

	const groups: PetOwnerLookupGroup[] = [];

	if (filteredPets.length > 0) {
		groups.push({
			value: "pets",
			label: `${petsGroupTitle} (${filteredPets.length})`,
			items: filteredPets.map((petItem) => ({
				kind: "PET",
				key: `pet-${petItem.petId}`,
				label: `${petItem.petName} (${petItem.ownerDisplayName})`,
				petItem,
			})),
		});
	}

	if (filteredOwners.length > 0) {
		groups.push({
			value: "owners",
			label: ownersGroupTitle,
			items: filteredOwners.map((ownerItem) => ({
				kind: "ADD_PET_FOR_OWNER",
				key: `owner-${ownerItem.ownerId}`,
				label: `เพิ่มสัตว์ใหม่ให้ ${ownerItem.displayName}`,
				ownerItem,
			})),
		});
	}

	return groups;
}

export function usePetOwnerCombobox({
	pets,
	owners,
	searchQuery: controlledQuery,
	onSearchQueryChange,
	onSelectPet,
	onAddPetForOwner,
	petsGroupTitle = "สัตว์เลี้ยงในทะเบียน",
	ownersGroupTitle = "เพิ่มสัตว์เลี้ยงตัวใหม่ให้เจ้าของเดิม",
}: UsePetOwnerComboboxOptions): UsePetOwnerComboboxReturn {
	const [internalQuery, setInternalQuery] = useState("");
	const searchQuery =
		controlledQuery !== undefined ? controlledQuery : internalQuery;

	const setSearchQuery = useCallback(
		(nextValue: string) => {
			if (onSearchQueryChange) {
				onSearchQueryChange(nextValue);
				return;
			}
			setInternalQuery(nextValue);
		},
		[onSearchQueryChange],
	);

	const lookupGroups = useMemo(
		() =>
			buildPetOwnerLookupGroups({
				pets,
				owners,
				searchQuery,
				includeAddPetForOwner: onAddPetForOwner !== undefined,
				petsGroupTitle,
				ownersGroupTitle,
			}),
		[
			onAddPetForOwner,
			owners,
			ownersGroupTitle,
			pets,
			petsGroupTitle,
			searchQuery,
		],
	);

	const handleComboboxInputChange = useCallback(
		(nextValue: string, details: { reason?: string }) => {
			if (details.reason === "item-press") {
				setSearchQuery("");
				return;
			}
			setSearchQuery(nextValue);
		},
		[setSearchQuery],
	);

	const handleComboboxSelect = useCallback(
		(option: PetOwnerLookupOption | null) => {
			if (!option) return;
			if (option.kind === "PET") {
				if (option.petItem.disabled) return;
				onSelectPet(option.petItem);
				return;
			}
			onAddPetForOwner?.(option.ownerItem.ownerId);
		},
		[onAddPetForOwner, onSelectPet],
	);

	const getLookupOptionLabel = useCallback(
		(option: PetOwnerLookupOption) => option.label,
		[],
	);

	const isLookupOptionEqual = useCallback(
		(itemValue: PetOwnerLookupOption, value: PetOwnerLookupOption) =>
			itemValue.key === value.key,
		[],
	);

	return {
		searchQuery,
		hasSearchQuery: searchQuery.length > 0,
		lookupGroups,
		handleComboboxInputChange,
		handleComboboxSelect,
		getLookupOptionLabel,
		isLookupOptionEqual,
	};
}
