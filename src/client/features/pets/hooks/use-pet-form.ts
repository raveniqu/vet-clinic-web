import type { FormValidateFn } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRegisterPetMutation } from "#/client/caches/pets/mutates/register-pet.mutate";
import { useUpdatePetMutation } from "#/client/caches/pets/mutates/update-pet.mutate";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { useAppForm } from "#/client/shared/components/app-form";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import {
	createStepFormSubmitValidator,
	resolveFirstFailedWizardStep,
	useMultiStepForm,
} from "#/client/shared/hooks/use-multi-step-form";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";
import {
	parsePetConflictError,
	parsePetUnprocessableError,
} from "../helpers/pet-error.helper";
import {
	mapPetDetailOwnerToSnapshot,
	mapPetDetailOwnerToSummary,
	mapPetDetailsToFormValues,
	mapPetFormValuesToRegisterInput,
	mapPetFormValuesToUpdateInput,
} from "../helpers/pet-form-mapper.helper";
import type {
	PetBreedOption,
	PetEditableRecord,
	PetFormValues,
	PetOwnerSnapshot,
	PetSpeciesOption,
	SelectedOwnerSummary,
} from "../models/pet-form.model";
import {
	INITIAL_PET_FORM_VALUES,
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
	PET_STEP_SCHEMAS,
	petFormFullSchema,
	resolvePetFieldStep,
} from "../models/pet-form.model";
import { usePetBreedsQuery, usePetSpeciesQuery } from "./use-pets";

export interface PetUpdatedPayload {
	values: PetFormValues;
	selectedOwnerDetail: PetOwnerSnapshot | null;
	resolvedSpecies: PetSpeciesOption | null;
	resolvedBreed: PetBreedOption | null;
}

export interface PetCreatedPayload {
	petId: number;
	petCode: string;
	values: PetFormValues;
	selectedOwnerSummary: SelectedOwnerSummary | null;
	selectedOwnerDetail: PetOwnerSnapshot | null;
	resolvedSpecies: PetSpeciesOption | null;
	resolvedBreed: PetBreedOption | null;
}

export interface PetCreateOpenOptions {
	initialOwnerSummary?: SelectedOwnerSummary;
	initialOwnerDetail?: PetOwnerSnapshot;
	lockOwner?: boolean;
}

export interface PetLockedOwnerOption {
	summary: SelectedOwnerSummary;
	detail?: PetOwnerSnapshot;
}

export interface UsePetFormOptions {
	editablePet?: PetEditableRecord | null;
	onPetUpdated?: (payload: PetUpdatedPayload) => void;
	onPetCreated?: (payload: PetCreatedPayload) => void;
	availableOwners?: readonly OwnerListItem[];
	onRequestCreateOwner?: () => void;
	lockedOwner?: PetLockedOwnerOption | null;
}

export function usePetForm(options?: UsePetFormOptions) {
	const [isOpen, setLocalOpen] = useState(false);
	const [mode, setMode] = useState<"create" | "edit">("create");
	const [editingPetId, setEditingPetId] = useState<number | null>(null);
	const [localOwnerLocked, setLocalOwnerLocked] = useState(false);
	const [isNewOwnerModalOpen, setIsNewOwnerModalOpen] = useState(false);
	const [conflictBanner, setConflictBanner] = useState<string | null>(null);
	const [selectedOwnerSummary, setSelectedOwnerSummary] =
		useState<SelectedOwnerSummary | null>(null);
	const [selectedOwnerDetail, setSelectedOwnerDetail] =
		useState<PetOwnerSnapshot | null>(null);
	const [customSpecies, setCustomSpecies] = useState<PetSpeciesOption[]>([]);
	const [customBreeds, setCustomBreeds] = useState<PetBreedOption[]>([]);

	const isEdit = mode === "edit";

	const petQuery = useQuery({
		...getPetByIdQuery(editingPetId ?? 0),
		enabled: isOpen && isEdit && editingPetId !== null && editingPetId > 0,
	});
	const speciesQuery = usePetSpeciesQuery({ enabled: isOpen });

	const registerMutation = useRegisterPetMutation();
	const updateMutation = useUpdatePetMutation();
	const lockedOwner = options?.lockedOwner ?? null;
	const isOwnerLocked = Boolean(!isEdit && (lockedOwner || localOwnerLocked));

	const onPetUpdatedRef = useRef(options?.onPetUpdated);
	onPetUpdatedRef.current = options?.onPetUpdated;
	const onPetCreatedRef = useRef(options?.onPetCreated);
	onPetCreatedRef.current = options?.onPetCreated;
	const onRequestCreateOwnerRef = useRef(options?.onRequestCreateOwner);
	onRequestCreateOwnerRef.current = options?.onRequestCreateOwner;
	const formRef = useRef<HTMLFormElement | null>(null);
	const submitHandlerRef = useRef<
		((values: PetFormValues) => Promise<void>) | null
	>(null);
	const invalidHandlerRef = useRef<
		((failedKeys: readonly string[]) => void) | null
	>(null);
	const hydratedKeyRef = useRef<string | null>(null);

	const focusFirstInvalidControl = useCallback(() => {
		requestAnimationFrame(() => {
			const formEl = formRef.current;
			if (!formEl) return;

			const invalidTarget = formEl.querySelector<HTMLElement>(
				'[aria-invalid="true"], [data-invalid="true"] input, [data-invalid="true"] textarea, [data-invalid="true"] button',
			);
			if (!invalidTarget) return;

			const reduceMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			invalidTarget.focus({ preventScroll: true });
			invalidTarget.scrollIntoView({
				behavior: reduceMotion ? "auto" : "smooth",
				block: "center",
			});
		});
	}, []);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(petFormFullSchema),
		[],
	);

	const form = useAppForm<
		PetFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<PetFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: INITIAL_PET_FORM_VALUES,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmitInvalid: ({ formApi }) => {
			const failedKeys = Object.keys(formApi.getAllErrors().fields);
			invalidHandlerRef.current?.(failedKeys);
		},
		onSubmit: async ({ value }) => {
			const parsed = petFormFullSchema.parse(value);
			await submitHandlerRef.current?.(parsed);
		},
	});

	const multiStep = useMultiStepForm<PetFormValues>({
		form,
		resetValues: INITIAL_PET_FORM_VALUES,
		totalSteps: 2,
		stepSchemas: PET_STEP_SCHEMAS,
		onValidationFailed: focusFirstInvalidControl,
	});

	const {
		currentStep,
		setFieldValue,
		setMultipleFields,
		setFieldSubmitError,
		nextStep,
		prevStep,
		goToStep,
		submitForm,
		resetFormState,
	} = multiStep;

	invalidHandlerRef.current = (failedKeys) => {
		if (failedKeys.length > 0) {
			goToStep(
				resolveFirstFailedWizardStep(failedKeys, resolvePetFieldStep, 2),
			);
		}
		focusFirstInvalidControl();
	};

	const formIsSubmitting = useStore(form.store, (state) => state.isSubmitting);
	const currentSpeciesId = useStore(
		form.store,
		(state) => state.values.speciesId,
	);

	const breedsQuery = usePetBreedsQuery(currentSpeciesId, {
		enabled: isOpen && currentSpeciesId > 0,
	});

	const setIsOpen = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			setIsNewOwnerModalOpen(false);
			setConflictBanner(null);
			setEditingPetId(null);
			setLocalOwnerLocked(false);
		}
		setLocalOpen(nextOpen);
	}, []);

	const resetForm = useCallback(() => {
		setConflictBanner(null);
		setLocalOwnerLocked(false);
		setSelectedOwnerSummary(lockedOwner?.summary ?? null);
		setSelectedOwnerDetail(lockedOwner?.detail ?? null);
		resetFormState({
			...INITIAL_PET_FORM_VALUES,
			ownerId: lockedOwner?.summary.ownerId ?? null,
		});
	}, [lockedOwner, resetFormState]);

	const openCreate = useCallback(
		(createOptions?: PetCreateOpenOptions) => {
			hydratedKeyRef.current = "create";
			setConflictBanner(null);
			const prefilledSummary =
				createOptions?.initialOwnerSummary ?? lockedOwner?.summary ?? null;
			const prefilledDetail =
				createOptions?.initialOwnerDetail ?? lockedOwner?.detail ?? null;
			setLocalOwnerLocked(Boolean(createOptions?.lockOwner));
			setSelectedOwnerSummary(prefilledSummary);
			setSelectedOwnerDetail(prefilledDetail);
			resetFormState({
				...INITIAL_PET_FORM_VALUES,
				ownerId: prefilledSummary?.ownerId ?? null,
			});
			setFieldValue("ownerId", prefilledSummary?.ownerId ?? null);
			setMode("create");
			setEditingPetId(null);
			setLocalOpen(true);
		},
		[lockedOwner, resetFormState, setFieldValue],
	);

	const openEdit = useCallback((petId: number) => {
		hydratedKeyRef.current = null;
		setConflictBanner(null);
		setMode("edit");
		setEditingPetId(petId);
		setLocalOwnerLocked(false);
		setLocalOpen(true);
	}, []);

	useEffect(() => {
		if (!isOpen) {
			hydratedKeyRef.current = null;
			return;
		}

		if (isEdit && editingPetId !== null && petQuery.data) {
			const nextHydrationKey = `edit:${editingPetId}:${petQuery.dataUpdatedAt}`;
			if (hydratedKeyRef.current !== nextHydrationKey) {
				hydratedKeyRef.current = nextHydrationKey;
				const loadedPet = petQuery.data;
				resetFormState(mapPetDetailsToFormValues(loadedPet));
				setSelectedOwnerSummary(mapPetDetailOwnerToSummary(loadedPet.owner));
				setSelectedOwnerDetail(mapPetDetailOwnerToSnapshot(loadedPet.owner));
			}
			return;
		}

		if (!isEdit && hydratedKeyRef.current !== "create") {
			hydratedKeyRef.current = "create";
			setSelectedOwnerSummary(lockedOwner?.summary ?? null);
			setSelectedOwnerDetail(lockedOwner?.detail ?? null);
			resetFormState({
				...INITIAL_PET_FORM_VALUES,
				ownerId: lockedOwner?.summary.ownerId ?? null,
			});
		}
	}, [
		isOpen,
		isEdit,
		editingPetId,
		lockedOwner,
		petQuery.data,
		petQuery.dataUpdatedAt,
		resetFormState,
	]);

	const resolveSpeciesAndBreed = useCallback(
		(values: PetFormValues) => {
			const mergedSpecies = [
				...(speciesQuery.data?.species ?? []),
				...customSpecies,
			];
			const mergedBreeds = [
				...(breedsQuery.data?.breeds.map((item) => ({
					...item,
					speciesId: values.speciesId,
				})) ?? []),
				...customBreeds,
			];
			const resolvedSpecies =
				mergedSpecies.find((item) => item.id === values.speciesId) ?? null;
			const resolvedBreed =
				values.breedId !== null
					? (mergedBreeds.find((item) => item.id === values.breedId) ?? null)
					: null;
			return { resolvedSpecies, resolvedBreed };
		},
		[
			breedsQuery.data?.breeds,
			customBreeds,
			customSpecies,
			speciesQuery.data?.species,
		],
	);

	submitHandlerRef.current = async (values: PetFormValues) => {
		setConflictBanner(null);

		try {
			if (isEdit && editingPetId !== null) {
				if (petQuery.data?.status === "DECEASED") {
					setConflictBanner(
						"สัตว์เลี้ยงสถานะเสียชีวิตไม่สามารถแก้ไขข้อมูลประจำตัวได้ กรุณาเปลี่ยนสถานะก่อน",
					);
					return;
				}
				const updateInput = mapPetFormValuesToUpdateInput(editingPetId, values);
				await updateMutation.mutateAsync(updateInput);

				const { resolvedSpecies, resolvedBreed } =
					resolveSpeciesAndBreed(values);
				onPetUpdatedRef.current?.({
					values,
					selectedOwnerDetail,
					resolvedSpecies,
					resolvedBreed,
				});

				setIsOpen(false);
				return;
			}

			const registerInput = mapPetFormValuesToRegisterInput(values);
			const createdPet = await registerMutation.mutateAsync(registerInput);

			onPetCreatedRef.current?.({
				petId: createdPet.petId,
				petCode: createdPet.petCode,
				values,
				selectedOwnerSummary:
					selectedOwnerSummary ?? mapPetDetailOwnerToSummary(createdPet.owner),
				selectedOwnerDetail:
					selectedOwnerDetail ?? mapPetDetailOwnerToSnapshot(createdPet.owner),
				resolvedSpecies: {
					id: createdPet.speciesId,
					speciesCode: createdPet.speciesCode,
				},
				resolvedBreed:
					createdPet.breedId !== null && createdPet.breedCode
						? {
								id: createdPet.breedId,
								speciesId: createdPet.speciesId,
								breedCode: createdPet.breedCode,
							}
						: null,
			});

			setIsOpen(false);
			resetForm();
		} catch (error) {
			const parsed = parseRpcError(error);
			if (!parsed) return;

			if (parsed.code === "CONFLICT") {
				const mappedConflict = parsePetConflictError(parsed.detail);
				if (mappedConflict) {
					goToStep(2);
					setFieldSubmitError(mappedConflict.field, mappedConflict.message);
					focusFirstInvalidControl();
					return;
				}
				setConflictBanner(
					"ข้อมูลบางส่วนซ้ำกับรายการที่มีอยู่ในระบบ กรุณาตรวจสอบและลองใหม่อีกครั้ง",
				);
				return;
			}

			if (parsed.code === "UNPROCESSABLE_ENTITY") {
				const mappedUnprocessable = parsePetUnprocessableError(parsed.detail);
				if (mappedUnprocessable) {
					goToStep(mappedUnprocessable.step);
					setFieldSubmitError(
						mappedUnprocessable.field,
						mappedUnprocessable.message,
					);
					focusFirstInvalidControl();
					return;
				}
				setConflictBanner("ข้อมูลบางส่วนไม่ผ่านเงื่อนไขของระบบ กรุณาตรวจสอบข้อมูลอีกครั้ง");
			}
		}
	};

	const handleOwnerCreated = useCallback(
		(newOwner: OwnerDetailsResponse) => {
			setFieldValue("ownerId", newOwner.ownerId);
			setSelectedOwnerSummary(mapOwnerDetailsToSummary(newOwner));
			setSelectedOwnerDetail(mapOwnerDetailsToSnapshot(newOwner));
			setIsNewOwnerModalOpen(false);
		},
		[setFieldValue],
	);

	const registerCustomSpecies = useCallback((species: PetSpeciesOption) => {
		setCustomSpecies((prev) => [
			...prev.filter((item) => item.id !== species.id),
			species,
		]);
	}, []);

	const registerCustomBreed = useCallback((breed: PetBreedOption) => {
		setCustomBreeds((prev) => [
			...prev.filter(
				(item) => !(item.id === breed.id && item.speciesId === breed.speciesId),
			),
			breed,
		]);
	}, []);

	const retryLoadPet = useCallback(() => {
		void petQuery.refetch();
	}, [petQuery]);

	const loadedPet = isEdit ? (petQuery.data ?? null) : null;
	const petCode = loadedPet?.petCode ?? null;
	const isLockedDeceasedEdit = Boolean(
		isEdit && loadedPet?.status === "DECEASED",
	);
	const initialOwnerId = loadedPet?.owner.ownerId ?? null;
	const initialSpeciesId = loadedPet?.speciesId ?? null;
	const initialSpeciesCode = loadedPet?.speciesCode ?? null;
	const isLoadingPet = isOpen && isEdit && petQuery.isPending;
	const isLoadPetError = isOpen && isEdit && petQuery.isError;
	const isSubmitting =
		formIsSubmitting || registerMutation.isPending || updateMutation.isPending;

	const requestCreateOwner = useCallback(() => {
		if (onRequestCreateOwnerRef.current) {
			onRequestCreateOwnerRef.current();
			return;
		}
		setIsNewOwnerModalOpen(true);
	}, []);

	return useMemo(
		() => ({
			form,
			formRef,
			isEdit,
			editingPetId,
			petCode,
			isLockedDeceasedEdit,
			initialOwnerId,
			initialSpeciesId,
			initialSpeciesCode,
			isOpen,
			isLoadingPet,
			isLoadPetError,
			conflictBanner,
			currentStep,
			isSubmitting,
			isOwnerLocked,
			selectedOwnerSummary,
			selectedOwnerDetail,
			availableOwners: options?.availableOwners,
			customSpecies,
			customBreeds,
			isNewOwnerModalOpen,
			setSelectedOwnerSummary,
			setSelectedOwnerDetail,
			setIsNewOwnerModalOpen,
			requestCreateOwner,
			registerCustomSpecies,
			registerCustomBreed,
			openCreate,
			openEdit,
			setIsOpen,
			setFieldValue,
			setMultipleFields,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			resetForm,
			retryLoadPet,
			handleOwnerCreated,
		}),
		[
			form,
			isEdit,
			editingPetId,
			petCode,
			isLockedDeceasedEdit,
			initialOwnerId,
			initialSpeciesId,
			initialSpeciesCode,
			isOpen,
			isLoadingPet,
			isLoadPetError,
			conflictBanner,
			currentStep,
			isSubmitting,
			isOwnerLocked,
			selectedOwnerSummary,
			selectedOwnerDetail,
			options?.availableOwners,
			customSpecies,
			customBreeds,
			isNewOwnerModalOpen,
			requestCreateOwner,
			registerCustomSpecies,
			registerCustomBreed,
			openCreate,
			openEdit,
			setIsOpen,
			setFieldValue,
			setMultipleFields,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			resetForm,
			retryLoadPet,
			handleOwnerCreated,
		],
	);
}
