import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
	INITIAL_BREED_SEEDS,
	INITIAL_SPECIES_SEEDS,
	PET_COLOR_MAX_LENGTH,
} from "../models/pet-form.model";

const PET_SPECIES_BREED_KEYS = [
	"speciesId",
	"breedId",
	"customBreedName",
	"color",
] as const;

export function usePetSpeciesBreed() {
	const {
		form,
		isEdit,
		initialSpeciesId,
		initialSpeciesName,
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
		return list.filter(
			(species) =>
				species.name.toLowerCase().includes(query) ||
				species.nameTh.toLowerCase().includes(query) ||
				species.group.toLowerCase().includes(query),
		);
	}, [allSpecies, exoticSearchQuery]);

	const filteredBreeds = useMemo(() => {
		if (!breedSearchQuery.trim()) return breedsForSpecies;
		const query = breedSearchQuery.toLowerCase().trim();
		return breedsForSpecies.filter((breed) =>
			breed.breedName.toLowerCase().includes(query),
		);
	}, [breedsForSpecies, breedSearchQuery]);

	const selectedSpecies = allSpecies.find(
		(species) => species.id === values.speciesId,
	);
	const isDog = values.speciesId === 1;
	const isCat = values.speciesId === 2;

	const selectedBreed =
		values.breedId !== null
			? breedsForSpecies.find((breed) => breed.id === values.breedId)
			: undefined;
	const hasSelectedBreed = Boolean(
		selectedBreed || values.customBreedName.trim(),
	);
	const currentBreedLabel =
		selectedBreed?.breedName ||
		values.customBreedName.trim() ||
		"เลือกหรือค้นหาสายพันธุ์ (ไม่บังคับ)";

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
				customBreedName: "",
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
			const matched = breedsForSpecies.find((breed) => breed.id === breedId);
			setMultipleFields({
				breedId,
				customBreedName: matched?.isCustom ? matched.breedName : "",
			});
			setIsBreedPopoverOpen(false);
		},
		[breedsForSpecies, setMultipleFields],
	);

	const handleClearBreed = useCallback(() => {
		setMultipleFields({
			breedId: null,
			customBreedName: "",
		});
		setBreedSearchQuery("");
		setIsAddingCustomBreedInline(false);
		setNewCustomBreedInput("");
		setIsBreedPopoverOpen(false);
		requestAnimationFrame(() => {
			breedTriggerRef.current?.focus();
		});
	}, [setMultipleFields]);

	const handleCreateCustomBreed = useCallback(
		(name: string) => {
			const trimmed = name.trim();
			if (!trimmed) return;

			const customId = Date.now();
			const customItem: PetBreedOption = {
				id: customId,
				speciesId: values.speciesId,
				breedName: trimmed,
				isCustom: true,
			};

			registerCustomBreed(customItem);
			setMultipleFields({
				breedId: customId,
				customBreedName: trimmed,
			});
			setBreedSearchQuery("");
			setIsAddingCustomBreedInline(false);
			setNewCustomBreedInput("");
			setIsBreedPopoverOpen(false);
		},
		[registerCustomBreed, setMultipleFields, values.speciesId],
	);

	const handleCreateCustomSpecies = useCallback(() => {
		const trimmed = newSpeciesName.trim();
		if (!trimmed) return;

		const newSpeciesId = Date.now();
		const newSpeciesItem: PetSpeciesOption = {
			id: newSpeciesId,
			code: trimmed.toUpperCase().replace(/\s+/g, "_"),
			name: trimmed,
			nameTh: trimmed,
			group: "EXOTIC",
			isCustom: true,
		};

		registerCustomSpecies(newSpeciesItem);
		handleSelectSpecies(newSpeciesId);
		setIsAddingNewSpeciesInline(false);
		setNewSpeciesName("");
		setExoticSearchQuery("");
		setIsExoticPopoverOpen(false);
	}, [handleSelectSpecies, newSpeciesName, registerCustomSpecies]);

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
					breed.breedName.toLowerCase() ===
					breedSearchQuery.trim().toLowerCase(),
			),
	);

	const hasSpeciesChanged =
		isEdit &&
		initialSpeciesId !== null &&
		values.speciesId !== initialSpeciesId;
	const colorLength = values.color.trim().length;
	const isColorOverLimit = colorLength > PET_COLOR_MAX_LENGTH;

	return {
		hasSpeciesChanged,
		initialSpeciesName,
		color: values.color,
		colorLength,
		isColorOverLimit,
		colorError,
		handleColorChange,
		speciesId: values.speciesId,
		selectedSpecies,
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
