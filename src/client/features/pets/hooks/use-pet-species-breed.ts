import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	useFormFieldError,
	useFormValues,
} from "#/client/shared/hooks/use-wizard-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import { formatSpeciesDisplayLabel } from "../models/pet-display.model";
import type {
	PetBreedOption,
	PetSpeciesOption,
} from "../models/pet-form.model";
import {
	INITIAL_BREED_SEEDS,
	INITIAL_SPECIES_SEEDS,
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
} from "../models/pet-form.model";

const PET_SPECIES_BREED_KEYS = ["speciesId", "breedId", "color"] as const;

export function usePetSpeciesBreed() {
	const {
		form,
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

	const allSpecies = useMemo(
		() => [...INITIAL_SPECIES_SEEDS, ...customSpecies],
		[customSpecies],
	);

	const breedsForSpecies = useMemo(
		() => [
			...INITIAL_BREED_SEEDS.filter(
				(breed) => breed.speciesId === values.speciesId,
			),
			...customBreeds.filter((breed) => breed.speciesId === values.speciesId),
		],
		[customBreeds, values.speciesId],
	);

	const [isExoticMode, setIsExoticMode] = useState(() => values.speciesId > 2);

	useEffect(() => {
		setIsExoticMode(values.speciesId > 2);
	}, [values.speciesId]);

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
		const list = allSpecies.filter((species) => species.id > 2);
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

	const selectedSpecies = allSpecies.find(
		(species) => species.id === values.speciesId,
	);
	const selectedSpeciesLabel = selectedSpecies
		? formatSpeciesDisplayLabel(selectedSpecies.speciesCode)
		: "";
	const isDog = values.speciesId === 1;
	const isCat = values.speciesId === 2;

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
		if (values.speciesId <= 2) {
			const firstExotic = allSpecies.find((species) => species.id > 2);
			if (firstExotic) {
				handleSelectSpecies(firstExotic.id);
			}
		}
	}, [allSpecies, handleSelectSpecies, values.speciesId]);

	const handleLeaveExoticMode = useCallback(() => {
		setIsExoticMode(false);
		handleSelectSpecies(1);
	}, [handleSelectSpecies]);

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
		(name: string) => {
			const trimmed = name.trim().slice(0, PET_BREED_CODE_MAX_LENGTH);
			if (!trimmed) return;

			const existing = breedsForSpecies.find(
				(breed) => breed.breedCode.toLowerCase() === trimmed.toLowerCase(),
			);
			if (existing) {
				setFieldValue("breedId", existing.id);
			} else {
				const customId = Date.now();
				const customItem: PetBreedOption = {
					id: customId,
					speciesId: values.speciesId,
					breedCode: trimmed,
				};

				registerCustomBreed(customItem);
				setFieldValue("breedId", customId);
			}

			setBreedSearchQuery("");
			setIsAddingCustomBreedInline(false);
			setNewCustomBreedInput("");
			setIsBreedPopoverOpen(false);
		},
		[breedsForSpecies, registerCustomBreed, setFieldValue, values.speciesId],
	);

	const handleCreateCustomSpecies = useCallback(() => {
		const trimmed = newSpeciesName.trim().slice(0, PET_SPECIES_CODE_MAX_LENGTH);
		if (!trimmed) return;

		const existing = allSpecies.find(
			(species) => species.speciesCode.toLowerCase() === trimmed.toLowerCase(),
		);
		if (existing) {
			handleSelectSpecies(existing.id);
		} else {
			const newSpeciesId = Date.now();
			const newSpeciesItem: PetSpeciesOption = {
				id: newSpeciesId,
				speciesCode: trimmed,
			};

			registerCustomSpecies(newSpeciesItem);
			handleSelectSpecies(newSpeciesId);
		}

		setIsAddingNewSpeciesInline(false);
		setNewSpeciesName("");
		setExoticSearchQuery("");
		setIsExoticPopoverOpen(false);
	}, [allSpecies, handleSelectSpecies, newSpeciesName, registerCustomSpecies]);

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
				handleCreateCustomSpecies();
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
				handleCreateCustomBreed(newCustomBreedInput);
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
		selectedSpecies,
		selectedSpeciesLabel,
		isDog,
		isCat,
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
