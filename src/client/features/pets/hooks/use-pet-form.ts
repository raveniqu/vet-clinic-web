import { useLocation, useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWizardForm } from "#/client/shared/hooks/use-wizard-form";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners.schema";
import { getTodayBangkokIsoDate } from "#/shared/schemas/owners.schema";
import type {
	PetBreedOption,
	PetEditableRecord,
	PetFormValues,
	PetOwnerSnapshot,
	PetSpeciesOption,
	SelectedOwnerSummary,
} from "../models/pet-form.model";
import {
	INITIAL_BREED_SEEDS,
	INITIAL_PET_FORM_VALUES,
	INITIAL_SPECIES_SEEDS,
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
	mapPetRecordToFormValues,
	PET_STEP_SCHEMAS,
	petFormFullSchema,
	resolvePetFieldStep,
} from "../models/pet-form.model";
import { petsRouteSearchSchema } from "../models/pets-route-search.model";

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
}

export interface UsePetFormOptions {
	editablePet?: PetEditableRecord | null;
	onPetUpdated?: (payload: PetUpdatedPayload) => void;
	onPetCreated?: (payload: PetCreatedPayload) => void;
	availableOwners?: readonly OwnerListItem[];
	onRequestCreateOwner?: () => void;
}

export function usePetForm(options?: UsePetFormOptions) {
	const location = useLocation();
	const navigate = useNavigate();
	const rawSearch = useSearch({ strict: false });

	const isPetsListRoute = location.pathname === "/pets";
	const parsedRouteSearch = petsRouteSearchSchema.safeParse(rawSearch);
	const routeOpenCreate = isPetsListRoute
		? Boolean(
				parsedRouteSearch.success && parsedRouteSearch.data.openAddNewForm,
			)
		: false;
	const routeEditPetId =
		isPetsListRoute && parsedRouteSearch.success
			? (parsedRouteSearch.data.editPetId ?? null)
			: null;

	const [localOpen, setLocalOpen] = useState(false);
	const [localMode, setLocalMode] = useState<"create" | "edit">("create");
	const [localEditPetId, setLocalEditPetId] = useState<number | null>(null);
	const [isNewOwnerModalOpen, setIsNewOwnerModalOpen] = useState(false);
	const [selectedOwnerSummary, setSelectedOwnerSummary] =
		useState<SelectedOwnerSummary | null>(null);
	const [selectedOwnerDetail, setSelectedOwnerDetail] =
		useState<PetOwnerSnapshot | null>(null);
	const [customSpecies, setCustomSpecies] = useState<PetSpeciesOption[]>([]);
	const [customBreeds, setCustomBreeds] = useState<PetBreedOption[]>([]);

	const editingPetId = isPetsListRoute ? routeEditPetId : localEditPetId;
	const mode: "create" | "edit" = isPetsListRoute
		? routeEditPetId !== null
			? "edit"
			: "create"
		: localMode;
	const isEdit = mode === "edit";
	const isOpen = isPetsListRoute
		? routeOpenCreate || routeEditPetId !== null
		: localOpen;

	const editablePet = options?.editablePet ?? null;
	const onPetCreatedRef = useRef(options?.onPetCreated);
	onPetCreatedRef.current = options?.onPetCreated;
	const onRequestCreateOwnerRef = useRef(options?.onRequestCreateOwner);
	onRequestCreateOwnerRef.current = options?.onRequestCreateOwner;
	const mockPetSequenceRef = useRef(500);
	const formRef = useRef<HTMLFormElement | null>(null);
	const submitHandlerRef = useRef<
		((values: PetFormValues) => Promise<void>) | null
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

	const handleControlledOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				setIsNewOwnerModalOpen(false);
			}

			if (isPetsListRoute) {
				void navigate({
					to: "/pets",
					search: (prev) => {
						const parsed = petsRouteSearchSchema.safeParse(prev);
						const current = parsed.success
							? parsed.data
							: petsRouteSearchSchema.parse({});
						return {
							...current,
							openAddNewForm: nextOpen ? current.openAddNewForm : undefined,
							editPetId: nextOpen ? current.editPetId : undefined,
						};
					},
					replace: true,
				});
				return;
			}

			setLocalOpen(nextOpen);
			if (!nextOpen) {
				setLocalEditPetId(null);
			}
		},
		[isPetsListRoute, navigate],
	);

	const wizard = useWizardForm<PetFormValues>({
		initialValues: INITIAL_PET_FORM_VALUES,
		resetValues: INITIAL_PET_FORM_VALUES,
		routePath: "/pets",
		totalSteps: 2,
		isOpenControlled: isOpen,
		onOpenChangeControlled: handleControlledOpenChange,
		stepSchemas: PET_STEP_SCHEMAS,
		fullSchema: petFormFullSchema,
		resolveFieldStep: resolvePetFieldStep,
		onValidationFailed: focusFirstInvalidControl,
		onSubmit: async (values) => {
			await submitHandlerRef.current?.(values);
		},
	});

	const {
		form,
		setIsOpen,
		goToStep,
		resetWizardState,
		setFieldValue,
		setMultipleFields,
	} = wizard;

	const resetForm = useCallback(() => {
		setSelectedOwnerSummary(null);
		setSelectedOwnerDetail(null);
		resetWizardState(INITIAL_PET_FORM_VALUES);
	}, [resetWizardState]);

	const openCreate = useCallback(
		(createOptions?: PetCreateOpenOptions) => {
			hydratedKeyRef.current = "create";
			const prefilledSummary = createOptions?.initialOwnerSummary ?? null;
			const prefilledDetail = createOptions?.initialOwnerDetail ?? null;
			setSelectedOwnerSummary(prefilledSummary);
			setSelectedOwnerDetail(prefilledDetail);
			resetWizardState({
				...INITIAL_PET_FORM_VALUES,
				ownerId: prefilledSummary?.ownerId ?? null,
			});

			if (isPetsListRoute) {
				void navigate({
					to: "/pets",
					search: (prev) => {
						const parsed = petsRouteSearchSchema.safeParse(prev);
						const current = parsed.success
							? parsed.data
							: petsRouteSearchSchema.parse({});
						return {
							...current,
							openAddNewForm: true,
							editPetId: undefined,
						};
					},
					replace: true,
				});
				return;
			}

			setLocalMode("create");
			setLocalEditPetId(null);
			setLocalOpen(true);
		},
		[isPetsListRoute, navigate, resetWizardState],
	);

	const openEdit = useCallback(
		(petId: number) => {
			hydratedKeyRef.current = null;

			if (isPetsListRoute) {
				void navigate({
					to: "/pets",
					search: (prev) => {
						const parsed = petsRouteSearchSchema.safeParse(prev);
						const current = parsed.success
							? parsed.data
							: petsRouteSearchSchema.parse({});
						return {
							...current,
							openAddNewForm: undefined,
							editPetId: petId,
						};
					},
					replace: true,
				});
				return;
			}

			setLocalMode("edit");
			setLocalEditPetId(petId);
			setLocalOpen(true);
		},
		[isPetsListRoute, navigate],
	);

	useEffect(() => {
		if (!isOpen) {
			hydratedKeyRef.current = null;
			return;
		}

		if (isEdit && editablePet && editingPetId !== null) {
			const nextHydrationKey = `edit:${editingPetId}`;
			if (hydratedKeyRef.current !== nextHydrationKey) {
				hydratedKeyRef.current = nextHydrationKey;
				resetWizardState(mapPetRecordToFormValues(editablePet));
				setSelectedOwnerSummary(editablePet.ownerSummary ?? null);
				setSelectedOwnerDetail(editablePet.ownerDetail ?? null);

				const customSpeciesOption = editablePet.speciesOption;
				if (
					customSpeciesOption &&
					!INITIAL_SPECIES_SEEDS.some(
						(item) => item.id === customSpeciesOption.id,
					)
				) {
					setCustomSpecies((prev) =>
						prev.some((item) => item.id === customSpeciesOption.id)
							? prev
							: [...prev, customSpeciesOption],
					);
				}

				const customBreedOption = editablePet.breedOption;
				if (
					customBreedOption &&
					!INITIAL_BREED_SEEDS.some((item) => item.id === customBreedOption.id)
				) {
					setCustomBreeds((prev) =>
						prev.some((item) => item.id === customBreedOption.id)
							? prev
							: [...prev, customBreedOption],
					);
				}
			}
			return;
		}

		if (!isEdit && hydratedKeyRef.current !== "create") {
			hydratedKeyRef.current = "create";
			setSelectedOwnerSummary(null);
			setSelectedOwnerDetail(null);
			resetWizardState(INITIAL_PET_FORM_VALUES);
		}
	}, [isOpen, isEdit, editingPetId, editablePet, resetWizardState]);

	submitHandlerRef.current = async (values: PetFormValues) => {
		if (isEdit && editingPetId !== null) {
			const allSpecies = [...INITIAL_SPECIES_SEEDS, ...customSpecies];
			const allBreeds = [...INITIAL_BREED_SEEDS, ...customBreeds];
			const resolvedSpecies =
				allSpecies.find((item) => item.id === values.speciesId) ??
				editablePet?.speciesOption ??
				null;
			const resolvedBreed =
				values.breedId !== null
					? (allBreeds.find((item) => item.id === values.breedId) ??
						editablePet?.breedOption ??
						null)
					: null;

			options?.onPetUpdated?.({
				values,
				selectedOwnerDetail,
				resolvedSpecies,
				resolvedBreed,
			});

			toast.add({
				description: `บันทึกการแก้ไขข้อมูลสัตว์เลี้ยง "${values.petName.trim()}" สำเร็จ`,
				type: "success",
			});
			setIsOpen(false);
			return;
		}

		const allSpecies = [...INITIAL_SPECIES_SEEDS, ...customSpecies];
		const allBreeds = [...INITIAL_BREED_SEEDS, ...customBreeds];
		const resolvedSpecies =
			allSpecies.find((item) => item.id === values.speciesId) ?? null;
		const resolvedBreed =
			values.breedId !== null
				? (allBreeds.find((item) => item.id === values.breedId) ?? null)
				: null;

		mockPetSequenceRef.current += 1;
		const seq = mockPetSequenceRef.current;
		const monthToken = getTodayBangkokIsoDate().replaceAll("-", "").slice(0, 6);
		const createdPetCode = `PET-${monthToken}-NP${String(seq).padStart(4, "0")}`;

		onPetCreatedRef.current?.({
			petId: seq,
			petCode: createdPetCode,
			values,
			selectedOwnerSummary,
			selectedOwnerDetail,
			resolvedSpecies,
			resolvedBreed,
		});

		toast.add({
			description: `ลงทะเบียนสัตว์เลี้ยง "${values.petName.trim()}" (${createdPetCode}) สำเร็จ`,
			type: "success",
		});
		setIsOpen(false);
		resetForm();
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
		setCustomSpecies((prev) =>
			prev.some((item) => item.id === species.id) ? prev : [...prev, species],
		);
	}, []);

	const registerCustomBreed = useCallback((breed: PetBreedOption) => {
		setCustomBreeds((prev) =>
			prev.some((item) => item.id === breed.id) ? prev : [...prev, breed],
		);
	}, []);

	const retryLoadPet = useCallback(() => {}, []);

	const petCode = isEdit ? (editablePet?.petCode ?? null) : null;
	const initialOwnerId = isEdit ? (editablePet?.ownerId ?? null) : null;
	const initialSpeciesId = isEdit ? (editablePet?.speciesId ?? null) : null;
	const initialSpeciesCode = isEdit
		? (editablePet?.speciesOption?.speciesCode ?? null)
		: null;
	const isLoadingPet = false;
	const isLoadPetError = false;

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
			initialOwnerId,
			initialSpeciesId,
			initialSpeciesCode,
			isOpen,
			isLoadingPet,
			isLoadPetError,
			currentStep: wizard.currentStep,
			isSubmitting: wizard.isSubmitting,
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
			nextStep: wizard.nextStep,
			prevStep: wizard.prevStep,
			goToStep,
			submitForm: wizard.submitForm,
			resetForm,
			retryLoadPet,
			handleOwnerCreated,
		}),
		[
			form,
			isEdit,
			editingPetId,
			petCode,
			initialOwnerId,
			initialSpeciesId,
			initialSpeciesCode,
			isOpen,
			wizard.currentStep,
			wizard.isSubmitting,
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
			wizard.nextStep,
			wizard.prevStep,
			goToStep,
			wizard.submitForm,
			resetForm,
			retryLoadPet,
			handleOwnerCreated,
		],
	);
}
