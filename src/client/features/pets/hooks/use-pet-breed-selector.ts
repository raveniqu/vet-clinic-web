import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useCreatePetBreedMutation } from "#/client/caches/pets/mutates/create-pet-breed.mutate";
import { formatSpeciesDisplayLabel } from "#/client/shared/helpers/pet-display.helper";
import { useFormValues } from "#/client/shared/hooks/use-multi-step-form";
import { usePetFormContext } from "../contexts/pet-form.context";
import type { PetBreedOption } from "../models/pet-form.model";
import { PET_BREED_CODE_MAX_LENGTH } from "../models/pet-form.model";
import { usePetBreedsQuery, usePetSpeciesQuery } from "./use-pets";

const PET_BREED_KEYS = ["speciesId", "breedId"] as const;

export function usePetBreedSelector() {
	const {
		form,
		isOpen,
		customSpecies,
		customBreeds,
		registerCustomBreed,
		setFieldValue,
	} = usePetFormContext();
	const values = useFormValues(form, PET_BREED_KEYS);

	const breedTriggerRef = useRef<HTMLButtonElement | null>(null);
	const speciesQuery = usePetSpeciesQuery({ enabled: isOpen });
	const breedsQuery = usePetBreedsQuery(values.speciesId, {
		enabled: isOpen && values.speciesId > 0,
	});
	const createBreedMutation = useCreatePetBreedMutation();

	const [prevSpeciesId, setPrevSpeciesId] = useState(values.speciesId);
	const [isBreedPopoverOpen, setIsBreedPopoverOpen] = useState(false);
	const [breedSearchQuery, setBreedSearchQuery] = useState("");
	const [isAddingCustomBreedInline, setIsAddingCustomBreedInline] =
		useState(false);
	const [newCustomBreedInput, setNewCustomBreedInput] = useState("");

	if (prevSpeciesId !== values.speciesId) {
		setPrevSpeciesId(values.speciesId);
		setBreedSearchQuery("");
		setIsAddingCustomBreedInline(false);
		setNewCustomBreedInput("");
	}

	const selectedSpeciesLabel = useMemo(() => {
		const matched =
			speciesQuery.data?.species.find((item) => item.id === values.speciesId) ??
			customSpecies.find((item) => item.id === values.speciesId);
		return matched
			? formatSpeciesDisplayLabel(matched.speciesCode)
			: "ชนิดสัตว์ที่เลือก";
	}, [customSpecies, speciesQuery.data?.species, values.speciesId]);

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

	const filteredBreeds = useMemo(() => {
		if (!breedSearchQuery.trim()) return breedsForSpecies;
		const query = breedSearchQuery.toLowerCase().trim();
		return breedsForSpecies.filter((breed) =>
			breed.breedCode.toLowerCase().includes(query),
		);
	}, [breedsForSpecies, breedSearchQuery]);

	const selectedBreed =
		values.breedId !== null
			? breedsForSpecies.find((breed) => breed.id === values.breedId)
			: undefined;
	const hasSelectedBreed = Boolean(selectedBreed);
	const currentBreedLabel =
		selectedBreed?.breedCode || "เลือกหรือค้นหาสายพันธุ์ (ไม่บังคับ)";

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

	const handleStartAddCustomBreed = useCallback(() => {
		setIsAddingCustomBreedInline(true);
		setNewCustomBreedInput("");
	}, []);

	const handleCancelCustomBreedInline = useCallback(() => {
		setIsAddingCustomBreedInline(false);
		setNewCustomBreedInput("");
	}, []);

	const handleBreedSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setBreedSearchQuery(event.target.value);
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

	return {
		breedId: values.breedId,
		breedTriggerRef,
		selectedSpeciesLabel,
		isLoadingBreeds: breedsQuery.isPending,
		isCreatingBreed: createBreedMutation.isPending,
		hasSelectedBreed,
		currentBreedLabel,
		filteredBreeds,
		isBreedPopoverOpen,
		setIsBreedPopoverOpen,
		breedSearchQuery,
		isAddingCustomBreedInline,
		newCustomBreedInput,
		isQuickAddCustomBreedVisible,
		handleSelectBreed,
		handleClearBreed,
		handleCreateCustomBreed,
		handleStartAddCustomBreed,
		handleCancelCustomBreedInline,
		handleBreedSearchChange,
		handleNewCustomBreedInputChange,
		handleBreedSearchKeyDown,
		handleCustomBreedInputKeyDown,
	};
}
