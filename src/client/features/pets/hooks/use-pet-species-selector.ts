import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCreatePetSpeciesMutation } from "#/client/caches/pets/mutates/create-pet-species.mutate";
import {
	formatSpeciesDisplayLabel,
	resolveSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import { useFormValues } from "#/client/shared/hooks/use-multi-step-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import type { PetSpeciesOption } from "../models/pet-form.model";
import { PET_SPECIES_CODE_MAX_LENGTH } from "../models/pet-form.model";
import { usePetSpeciesQuery } from "./use-pets";

const PET_SPECIES_KEYS = ["speciesId"] as const;

export function usePetSpeciesSelector() {
	const {
		form,
		isOpen,
		isEdit,
		initialSpeciesId,
		initialSpeciesCode,
		customSpecies,
		registerCustomSpecies,
		setFieldValue,
		setMultipleFields,
	} = usePetFormContext();
	const values = useFormValues(form, PET_SPECIES_KEYS);

	const speciesQuery = usePetSpeciesQuery({ enabled: isOpen });
	const createSpeciesMutation = useCreatePetSpeciesMutation();

	const allSpecies = useMemo<PetSpeciesOption[]>(() => {
		const map = new Map<number, PetSpeciesOption>();
		for (const item of speciesQuery.data?.species ?? []) {
			map.set(item.id, item);
		}
		for (const custom of customSpecies) {
			map.set(custom.id, custom);
		}
		return Array.from(map.values());
	}, [customSpecies, speciesQuery.data?.species]);

	const dogSpecies = useMemo(
		() =>
			allSpecies.find(
				(item) => resolveSpeciesGroupFromCode(item.speciesCode) === "CANINE",
			),
		[allSpecies],
	);
	const catSpecies = useMemo(
		() =>
			allSpecies.find(
				(item) => resolveSpeciesGroupFromCode(item.speciesCode) === "FELINE",
			),
		[allSpecies],
	);
	const dogSpeciesId = dogSpecies?.id ?? 1;
	const catSpeciesId = catSpecies?.id ?? 2;

	const selectedSpecies = allSpecies.find(
		(species) => species.id === values.speciesId,
	);
	const selectedSpeciesGroup = selectedSpecies
		? resolveSpeciesGroupFromCode(selectedSpecies.speciesCode)
		: values.speciesId === catSpeciesId
			? "FELINE"
			: values.speciesId === dogSpeciesId
				? "CANINE"
				: "EXOTIC";
	const isDog = values.speciesId === dogSpeciesId;
	const isCat = values.speciesId === catSpeciesId;

	const [prevSpeciesGroup, setPrevSpeciesGroup] =
		useState(selectedSpeciesGroup);
	const [isExoticMode, setIsExoticMode] = useState(
		() => selectedSpeciesGroup === "EXOTIC",
	);

	if (prevSpeciesGroup !== selectedSpeciesGroup) {
		setPrevSpeciesGroup(selectedSpeciesGroup);
		setIsExoticMode(selectedSpeciesGroup === "EXOTIC");
	}

	useEffect(() => {
		if (isEdit || allSpecies.length === 0 || selectedSpecies) {
			return;
		}
		const defaultSpeciesId =
			dogSpeciesId > 0 ? dogSpeciesId : (allSpecies[0]?.id ?? 0);
		if (defaultSpeciesId > 0) {
			setFieldValue("speciesId", defaultSpeciesId);
		}
	}, [allSpecies, dogSpeciesId, isEdit, selectedSpecies, setFieldValue]);

	const [isExoticPopoverOpen, setIsExoticPopoverOpen] = useState(false);
	const [exoticSearchQuery, setExoticSearchQuery] = useState("");
	const [isAddingNewSpeciesInline, setIsAddingNewSpeciesInline] =
		useState(false);
	const [newSpeciesName, setNewSpeciesName] = useState("");

	const filteredExoticSpecies = useMemo(() => {
		const list = allSpecies.filter(
			(species) =>
				resolveSpeciesGroupFromCode(species.speciesCode) === "EXOTIC",
		);
		if (!exoticSearchQuery.trim()) return list;
		const query = exoticSearchQuery.toLowerCase().trim();
		return list.filter((species) => {
			const label = formatSpeciesDisplayLabel(species.speciesCode);
			return (
				species.speciesCode.toLowerCase().includes(query) ||
				label.toLowerCase().includes(query)
			);
		});
	}, [allSpecies, exoticSearchQuery]);

	const selectedSpeciesLabel = selectedSpecies
		? formatSpeciesDisplayLabel(selectedSpecies.speciesCode)
		: "เลือกหรือเพิ่มชนิดสัตว์";

	const handleSelectSpecies = useCallback(
		(speciesId: number) => {
			setMultipleFields({
				speciesId,
				breedId: null,
			});
			setIsExoticPopoverOpen(false);
		},
		[setMultipleFields],
	);

	const handleEnterExoticMode = useCallback(() => {
		setIsExoticMode(true);
		if (selectedSpeciesGroup !== "EXOTIC") {
			const firstExotic = allSpecies.find(
				(species) =>
					resolveSpeciesGroupFromCode(species.speciesCode) === "EXOTIC",
			);
			if (firstExotic) {
				handleSelectSpecies(firstExotic.id);
			}
		}
	}, [allSpecies, handleSelectSpecies, selectedSpeciesGroup]);

	const handleLeaveExoticMode = useCallback(() => {
		setIsExoticMode(false);
		handleSelectSpecies(dogSpeciesId);
	}, [dogSpeciesId, handleSelectSpecies]);

	const handleCreateCustomSpecies = useCallback(async () => {
		const trimmed = newSpeciesName.trim().slice(0, PET_SPECIES_CODE_MAX_LENGTH);
		if (!trimmed || createSpeciesMutation.isPending) return;

		const existing = allSpecies.find(
			(species) => species.speciesCode.toLowerCase() === trimmed.toLowerCase(),
		);
		if (existing) {
			handleSelectSpecies(existing.id);
			setIsAddingNewSpeciesInline(false);
			setNewSpeciesName("");
			setExoticSearchQuery("");
			setIsExoticPopoverOpen(false);
			return;
		}

		try {
			const created = await createSpeciesMutation.mutateAsync({
				speciesCode: trimmed,
			});
			registerCustomSpecies({
				id: created.id,
				speciesCode: trimmed,
			});
			handleSelectSpecies(created.id);
			setIsAddingNewSpeciesInline(false);
			setNewSpeciesName("");
			setExoticSearchQuery("");
			setIsExoticPopoverOpen(false);
		} catch {
			// Duplicate/validation toast is centrally handled by MutationCache in client/caches/global.ts
		}
	}, [
		allSpecies,
		createSpeciesMutation,
		handleSelectSpecies,
		newSpeciesName,
		registerCustomSpecies,
	]);

	const handleStartAddNewSpecies = useCallback(() => {
		setIsAddingNewSpeciesInline(true);
		setNewSpeciesName(exoticSearchQuery.trim());
	}, [exoticSearchQuery]);

	const handleCancelNewSpeciesInline = useCallback(() => {
		setIsAddingNewSpeciesInline(false);
		setNewSpeciesName("");
	}, []);

	const handleExoticSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setExoticSearchQuery(event.target.value);
		},
		[],
	);

	const handleNewSpeciesNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setNewSpeciesName(event.target.value);
		},
		[],
	);

	const handleExoticSearchKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			if (event.key !== "Escape") {
				event.stopPropagation();
			}
		},
		[],
	);

	const handleNewSpeciesNameKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			if (event.key === "Enter") {
				event.preventDefault();
				event.stopPropagation();
				void handleCreateCustomSpecies();
			} else if (event.key !== "Escape") {
				event.stopPropagation();
			}
		},
		[handleCreateCustomSpecies],
	);

	const hasSpeciesChanged =
		isEdit &&
		initialSpeciesId !== null &&
		values.speciesId !== initialSpeciesId;
	const initialSpeciesLabel = initialSpeciesCode
		? formatSpeciesDisplayLabel(initialSpeciesCode)
		: null;

	return {
		hasSpeciesChanged,
		initialSpeciesLabel,
		speciesId: values.speciesId,
		dogSpeciesId,
		catSpeciesId,
		selectedSpecies,
		selectedSpeciesLabel,
		isDog,
		isCat,
		isLoadingSpecies: speciesQuery.isPending,
		isCreatingSpecies: createSpeciesMutation.isPending,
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
	};
}
