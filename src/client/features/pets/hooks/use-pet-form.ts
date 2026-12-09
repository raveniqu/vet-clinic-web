import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRegisterPetMutation } from "#/client/caches/pets/mutates/register-pet.mutate";
import { useUpdatePetMutation } from "#/client/caches/pets/mutates/update-pet.mutate";
import { getPetBreedsQuery } from "#/client/caches/pets/queries/get-pet-breeds.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { useWizardForm } from "#/client/shared/hooks/use-wizard-form";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners.schema";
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
	mapPetDetailOwnerToSnapshot,
	mapPetDetailOwnerToSummary,
	mapPetDetailsToFormValues,
	mapPetFormValuesToRegisterInput,
	mapPetFormValuesToUpdateInput,
	PET_STEP_SCHEMAS,
	parsePetConflictError,
	parsePetUnprocessableError,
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
	const [localOwnerLocked, setLocalOwnerLocked] = useState(false);
	const [isNewOwnerModalOpen, setIsNewOwnerModalOpen] = useState(false);
	const [conflictBanner, setConflictBanner] = useState<string | null>(null);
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

	const petQuery = useQuery({
		...getPetByIdQuery(editingPetId ?? 0),
		enabled: isOpen && isEdit && editingPetId !== null && editingPetId > 0,
	});
	const speciesQuery = useQuery({
		...getPetSpeciesQuery(),
		enabled: isOpen,
	});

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
				setConflictBanner(null);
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
				setLocalOwnerLocked(false);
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

	const currentSpeciesId = useMemo(
		() => form.state.values.speciesId,
		[form.state.values.speciesId],
	);

	const breedsQuery = useQuery({
		...getPetBreedsQuery(currentSpeciesId),
		enabled: isOpen && currentSpeciesId > 0,
	});

	const resetForm = useCallback(() => {
		setConflictBanner(null);
		setLocalOwnerLocked(false);
		setSelectedOwnerSummary(lockedOwner?.summary ?? null);
		setSelectedOwnerDetail(lockedOwner?.detail ?? null);
		resetWizardState({
			...INITIAL_PET_FORM_VALUES,
			ownerId: lockedOwner?.summary.ownerId ?? null,
		});
	}, [lockedOwner, resetWizardState]);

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
			resetWizardState({
				...INITIAL_PET_FORM_VALUES,
				ownerId: prefilledSummary?.ownerId ?? null,
			});
			setFieldValue("ownerId", prefilledSummary?.ownerId ?? null);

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
		[isPetsListRoute, lockedOwner, navigate, resetWizardState, setFieldValue],
	);

	const openEdit = useCallback(
		(petId: number) => {
			hydratedKeyRef.current = null;
			setConflictBanner(null);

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
			setLocalOwnerLocked(false);
			setLocalOpen(true);
		},
		[isPetsListRoute, navigate],
	);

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
				resetWizardState(mapPetDetailsToFormValues(loadedPet));
				setSelectedOwnerSummary(mapPetDetailOwnerToSummary(loadedPet.owner));
				setSelectedOwnerDetail(mapPetDetailOwnerToSnapshot(loadedPet.owner));
			}
			return;
		}

		if (!isEdit && hydratedKeyRef.current !== "create") {
			hydratedKeyRef.current = "create";
			setSelectedOwnerSummary(lockedOwner?.summary ?? null);
			setSelectedOwnerDetail(lockedOwner?.detail ?? null);
			resetWizardState({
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
		resetWizardState,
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
			if (!parsed) {
				return;
			}

			if (parsed.code === "CONFLICT") {
				const mappedConflict = parsePetConflictError(parsed.detail);
				if (mappedConflict) {
					goToStep(2);
					form.setFieldMeta(mappedConflict.field, (prev) => ({
						...prev,
						errorMap: {
							...prev.errorMap,
							onSubmit: mappedConflict.message,
						},
					}));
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
					form.setFieldMeta(mappedUnprocessable.field, (prev) => ({
						...prev,
						errorMap: {
							...prev.errorMap,
							onSubmit: mappedUnprocessable.message,
						},
					}));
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
		setCustomSpecies((prev) => {
			const filtered = prev.filter((item) => item.id !== species.id);
			return [...filtered, species];
		});
	}, []);

	const registerCustomBreed = useCallback((breed: PetBreedOption) => {
		setCustomBreeds((prev) => {
			const filtered = prev.filter(
				(item) => !(item.id === breed.id && item.speciesId === breed.speciesId),
			);
			return [...filtered, breed];
		});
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
		wizard.isSubmitting ||
		registerMutation.isPending ||
		updateMutation.isPending;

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
			currentStep: wizard.currentStep,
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
			isLockedDeceasedEdit,
			initialOwnerId,
			initialSpeciesId,
			initialSpeciesCode,
			isOpen,
			isLoadingPet,
			isLoadPetError,
			conflictBanner,
			wizard.currentStep,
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
