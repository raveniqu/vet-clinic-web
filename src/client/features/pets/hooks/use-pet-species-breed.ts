import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCreatePetBreedMutation } from "#/client/caches/pets/mutates/create-pet-breed.mutate";
import { useCreatePetSpeciesMutation } from "#/client/caches/pets/mutates/create-pet-species.mutate";
import { getPetBreedsQuery } from "#/client/caches/pets/queries/get-pet-breeds.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import {
	formatSpeciesDisplayLabel,
	resolveSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import {
	useFormFieldError,
	useFormValues,
} from "#/client/shared/hooks/use-wizard-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import type {
	PetBreedOption,
	PetSpeciesOption,
} from "../models/pet-form.model";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
} from "../models/pet-form.model";

const PET_SPECIES_BREED_KEYS = ["speciesId", "breedId", "color"] as const;

export function usePetSpeciesBreed() {
	const {
		form,
		isOpen,
		isEdit,
		initialSpeciesId,
		initialSpeciesCode,
		customSpecies,
		customBreeds,
		registerCustomSpecies,
		registerCustomBreed,
		setFieldValue,
		setMultipleFields,
	} = usePetFormContext();
	const values = useFormValues(form, PET_SPECIES_BREED_KEYS);
	const colorError = useFormFieldError(form, "color");

	const breedTriggerRef = useRef<HTMLButtonElement | null>(null);

	const speciesQuery = useQuery({
		...getPetSpeciesQuery(),
		enabled: isOpen,
	});
	const breedsQuery = useQuery({
		...getPetBreedsQuery(values.speciesId),
		enabled: isOpen && values.speciesId > 0,
	});
	const createSpeciesMutation = useCreatePetSpeciesMutation();
	const createBreedMutation = useCreatePetBreedMutation();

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

	const breedsForSpecies = useMemo<PetBreedOption[]>(() => {
		const map = new Map<number, PetBreedOption>();
		for (const item of breedsQuery.data?.breeds ?? []) {
			map.set(item.id, {
				id: item.id,
				speciesId: values.speciesId,
				breedCode: item.breedCode,
				createdAt: item.createdAt,
			});
		}
		for (const custom of customBreeds) {
			if (custom.speciesId === values.speciesId) {
				map.set(custom.id, custom);
			}
		}
		return Array.from(map.values());
	}, [breedsQuery.data?.breeds, customBreeds, values.speciesId]);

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

	const [isExoticMode, setIsExoticMode] = useState(
		() => selectedSpeciesGroup === "EXOTIC",
	);

	useEffect(() => {
		setIsExoticMode(selectedSpeciesGroup === "EXOTIC");
	}, [selectedSpeciesGroup]);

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

	useEffect(() => {
		if (isEdit || allSpecies.length === 0 || selectedSpecies) {
			return;
		}
		const defaultSpeciesId =
			dogSpeciesId > 0 ? dogSpeciesId : allSpecies[0]?.id ?? 0;
		if (defaultSpeciesId > 0) {
			setFieldValue("speciesId", defaultSpeciesId);
		}
	}, [allSpecies, dogSpeciesId, isEdit, selectedSpecies, setFieldValue]);

	const [isExoticPopoverOpen, setIsExoticPopoverOpen] = useState(false);
	const [exoticSearchQuery, setExoticSearchQuery] = useState("");
	const [isAddingNewSpeciesInline, setIsAddingNewSpeciesInline] =
		useState(false);
	const [newSpeciesName, setNewSpeciesName] = useState("");

	const [isBreedPopoverOpen, setIsBreedPopoverOpen] = useState(false);
	const [breedSearchQuery, setBreedSearchQuery] = useState("");
	const [isAddingCustomBreedInline, setIsAddingCustomBreedInline] =
		useState(false);
	const [newCustomBreedInput, setNewCustomBreedInput] = useState("");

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

	const filteredBreeds = useMemo(() => {
		if (!breedSearchQuery.trim()) return breedsForSpecies;
		const query = breedSearchQuery.toLowerCase().trim();
		return breedsForSpecies.filter((breed) =>
			breed.breedCode.toLowerCase().includes(query),
		);
	}, [breedsForSpecies, breedSearchQuery]);

	const selectedSpeciesLabel = selectedSpecies
		? formatSpeciesDisplayLabel(selectedSpecies.speciesCode)
		: "เลือกหรือเพิ่มชนิดสัตว์";

	const selectedBreed =
		values.breedId !== null
			? breedsForSpecies.find((breed) => breed.id === values.breedId)
			: undefined;
	const hasSelectedBreed = Boolean(selectedBreed);
	const currentBreedLabel =
		selectedBreed?.breedCode || "เลือกหรือค้นหาสายพันธุ์ (ไม่บังคับ)";

	const handleColorChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("color", event.target.value);
		},
		[setFieldValue],
	);

	const handleSelectSpecies = useCallback(
		(speciesId: number) => {
			setMultipleFields({
				speciesId,
				breedId: null,
			});
			setBreedSearchQuery("");
			setIsAddingCustomBreedInline(false);
			setNewCustomBreedInput("");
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

	const handleSelectBreed = useCallback(
		(breedId: number) => {
			setFieldValue("breedId", breedId);
			setIsBreedPopoverOpen(false);
		},
		[setFieldValue],
	);

	const handleClearBreed = useCallback(() => {
		setFieldValue("breedId", null);
		setBreedSearchQuery("");
		setIsAddingCustomBreedInline(false);
		setNewCustomBreedInput("");
		setIsBreedPopoverOpen(false);
		requestAnimationFrame(() => {
			breedTriggerRef.current?.focus();
		});
	}, [setFieldValue]);

	const handleCreateCustomBreed = useCallback(
		async (name: string) => {
			const trimmed = name.trim().slice(0, PET_BREED_CODE_MAX_LENGTH);
			if (!trimmed || values.speciesId <= 0 || createBreedMutation.isPending) {
				return;
			}

			const existing = breedsForSpecies.find(
				(breed) => breed.breedCode.toLowerCase() === trimmed.toLowerCase(),
			);
			if (existing) {
				setFieldValue("breedId", existing.id);
				setBreedSearchQuery("");
				setIsAddingCustomBreedInline(false);
				setNewCustomBreedInput("");
				setIsBreedPopoverOpen(false);
				return;
			}

			try {
				const created = await createBreedMutation.mutateAsync({
					speciesId: values.speciesId,
					breedCode: trimmed,
				});
				registerCustomBreed({
					id: created.id,
					speciesId: values.speciesId,
					breedCode: trimmed,
				});
				setFieldValue("breedId", created.id);
				setBreedSearchQuery("");
				setIsAddingCustomBreedInline(false);
				setNewCustomBreedInput("");
				setIsBreedPopoverOpen(false);
			} catch {
				// Duplicate/validation toast is centrally handled by MutationCache in client/caches/global.ts
			}
		},
		[
			breedsForSpecies,
			createBreedMutation,
			registerCustomBreed,
			setFieldValue,
			values.speciesId,
		],
	);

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

	const handleStartAddCustomBreed = useCallback(() => {
		setIsAddingCustomBreedInline(true);
		setNewCustomBreedInput("");
	}, []);

	const handleCancelCustomBreedInline = useCallback(() => {
		setIsAddingCustomBreedInline(false);
		setNewCustomBreedInput("");
	}, []);

	const handleExoticSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setExoticSearchQuery(event.target.value);
		},
		[],
	);

	const handleBreedSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setBreedSearchQuery(event.target.value);
		},
		[],
	);

	const handleNewSpeciesNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setNewSpeciesName(event.target.value);
		},
		[],
	);

	const handleNewCustomBreedInputChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setNewCustomBreedInput(event.target.value);
		},
		[],
	);

	const handleBreedSearchKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			if (event.key !== "Escape") {
				event.stopPropagation();
			}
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

	const handleCustomBreedInputKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			if (event.key === "Enter") {
				event.preventDefault();
				event.stopPropagation();
				void handleCreateCustomBreed(newCustomBreedInput);
			} else if (event.key !== "Escape") {
				event.stopPropagation();
			}
		},
		[handleCreateCustomBreed, newCustomBreedInput],
	);

	const isQuickAddCustomBreedVisible = Boolean(
		breedSearchQuery.trim() &&
			!breedsForSpecies.some(
				(breed) =>
					breed.breedCode.toLowerCase() ===
					breedSearchQuery.trim().toLowerCase(),
			),
	);

	const hasSpeciesChanged =
		isEdit &&
		initialSpeciesId !== null &&
		values.speciesId !== initialSpeciesId;
	const initialSpeciesLabel = initialSpeciesCode
		? formatSpeciesDisplayLabel(initialSpeciesCode)
		: null;
	const colorLength = values.color.trim().length;
	const isColorOverLimit = colorLength > PET_COLOR_MAX_LENGTH;

	return {
		hasSpeciesChanged,
		initialSpeciesLabel,
		color: values.color,
		colorLength,
		isColorOverLimit,
		colorError,
		handleColorChange,
		speciesId: values.speciesId,
		dogSpeciesId,
		catSpeciesId,
		selectedSpecies,
		selectedSpeciesLabel,
		isDog,
		isCat,
		isLoadingSpecies: speciesQuery.isPending,
		isLoadingBreeds: breedsQuery.isPending,
		isCreatingSpecies: createSpeciesMutation.isPending,
		isCreatingBreed: createBreedMutation.isPending,
		isExoticMode,
		isExoticPopoverOpen,
		setIsExoticPopoverOpen,
		exoticSearchQuery,
		filteredExoticSpecies,
		isAddingNewSpeciesInline,
		newSpeciesName,
		breedId: values.breedId,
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
	};
}
