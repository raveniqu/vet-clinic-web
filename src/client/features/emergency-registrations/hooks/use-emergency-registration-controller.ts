import type {
	FormValidateFn,
	GlobalFormValidationError,
} from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRegisterEmergencyMutation } from "#/client/caches/emergency-registrations/mutates/register-emergency.mutate";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import type {
	AppFormApi,
	AppFormSelectOption,
} from "#/client/shared/components/app-form";
import {
	createZodStepValidatorErrors,
	useAppForm,
} from "#/client/shared/components/app-form";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import type { EmergencyRegistrationResponse } from "#/shared/schemas/emergency-registrations/emergency-registration-responses.schema";
import type { DuplicatePhoneOwnerCandidate } from "../helpers/emergency-registration.helper";
import {
	mapEmergencyFormToRegisterInput,
	matchOwnerByPhone,
	parseEmergencyConflictMessage,
	parseEmergencyUnprocessableError,
	resolveEmergencySpeciesCatalog,
} from "../helpers/emergency-registration.helper";
import type {
	EmergencyModalMode,
	EmergencyRegistrationFormValues,
	EmergencySpeciesQuickPick,
} from "../models/emergency-registration-form.model";
import {
	emergencyQueueFormSchema,
	emergencyStandaloneFormSchema,
	INITIAL_EMERGENCY_FORM_VALUES,
} from "../models/emergency-registration-form.model";

export interface EmergencyQueueSubmitPayload {
	readonly registration: EmergencyRegistrationResponse;
	readonly values: EmergencyRegistrationFormValues;
	readonly resolvedSpeciesCode: string | null;
}

export interface UseEmergencyRegistrationControllerOptions {
	readonly mode: EmergencyModalMode;
	readonly controlledOpen?: boolean;
	readonly onControlledOpenChange?: (open: boolean) => void;
	readonly vetOptions?: readonly AppFormSelectOption[];
	readonly onQueueSubmit?: (
		payload: EmergencyQueueSubmitPayload,
	) => Promise<void> | undefined;
	readonly onDuplicatePhoneJumpToWalkIn?: (phoneNumber: string) => void;
	readonly onStandaloneSuccess?: (
		registration: EmergencyRegistrationResponse,
	) => void;
}

export interface EmergencyRegistrationControllerState {
	readonly mode: EmergencyModalMode;
	readonly isQueueMode: boolean;
	readonly open: boolean;
	readonly isPending: boolean;
	readonly form: AppFormApi<EmergencyRegistrationFormValues>;
	readonly speciesQuickPick: EmergencySpeciesQuickPick;
	readonly dogSpeciesAvailable: boolean;
	readonly catSpeciesAvailable: boolean;
	readonly isLoadingSpecies: boolean;
	readonly isLoadSpeciesError: boolean;
	readonly otherSpeciesOptions: readonly AppFormSelectOption[];
	readonly vetOptions: readonly AppFormSelectOption[];
	readonly conflictMessage: string | null;
	readonly duplicateOwnerCandidate: DuplicatePhoneOwnerCandidate | null;
	readonly openModal: () => void;
	readonly closeModal: () => void;
	readonly handleOpenChange: (nextOpen: boolean) => void;
	readonly handlePhoneInputChange: (rawValue: string) => void;
	readonly selectSpeciesQuickPick: (pick: EmergencySpeciesQuickPick) => void;
	readonly retryLoadSpecies: () => void;
	readonly handleJumpToWalkInSearch: () => void;
}

export function useEmergencyRegistrationController({
	mode,
	controlledOpen,
	onControlledOpenChange,
	vetOptions = [],
	onQueueSubmit,
	onDuplicatePhoneJumpToWalkIn,
	onStandaloneSuccess,
}: UseEmergencyRegistrationControllerOptions): EmergencyRegistrationControllerState {
	const queryClient = useQueryClient();
	const isQueueMode = mode === "queue";
	const [localOpen, setLocalOpen] = useState(false);
	const [conflictMessage, setConflictMessage] = useState<string | null>(null);
	const [conflictMatchedOwner, setConflictMatchedOwner] =
		useState<DuplicatePhoneOwnerCandidate | null>(null);
	const [isQueueSubmitting, setIsQueueSubmitting] = useState(false);

	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? Boolean(controlledOpen) : localOpen;

	const onControlledOpenChangeRef = useRef(onControlledOpenChange);
	onControlledOpenChangeRef.current = onControlledOpenChange;
	const onQueueSubmitRef = useRef(onQueueSubmit);
	onQueueSubmitRef.current = onQueueSubmit;
	const onJumpRef = useRef(onDuplicatePhoneJumpToWalkIn);
	onJumpRef.current = onDuplicatePhoneJumpToWalkIn;
	const onStandaloneSuccessRef = useRef(onStandaloneSuccess);
	onStandaloneSuccessRef.current = onStandaloneSuccess;

	const setOpenState = useCallback(
		(nextOpen: boolean) => {
			if (isControlled) {
				onControlledOpenChangeRef.current?.(nextOpen);
				return;
			}
			setLocalOpen(nextOpen);
		},
		[isControlled],
	);

	const registerEmergencyMutation = useRegisterEmergencyMutation({
		suppressSuccessToast: isQueueMode,
	});
	const isPending = registerEmergencyMutation.isPending || isQueueSubmitting;

	const speciesQuery = useQuery({
		...getPetSpeciesQuery(),
		enabled: open,
	});

	const speciesCatalog = useMemo(
		() => resolveEmergencySpeciesCatalog(speciesQuery.data?.species ?? []),
		[speciesQuery.data?.species],
	);

	const activeSchemaRef = useRef(
		isQueueMode ? emergencyQueueFormSchema : emergencyStandaloneFormSchema,
	);
	activeSchemaRef.current = isQueueMode
		? emergencyQueueFormSchema
		: emergencyStandaloneFormSchema;

	const speciesCatalogRef = useRef(speciesCatalog);
	speciesCatalogRef.current = speciesCatalog;

	const validateOnSubmit = useCallback<
		FormValidateFn<EmergencyRegistrationFormValues>
	>(({ value }) => {
		const fieldErrors = createZodStepValidatorErrors(
			activeSchemaRef.current,
			value,
		);
		if (Object.keys(fieldErrors).length === 0) {
			return undefined;
		}
		return {
			fields:
				fieldErrors as GlobalFormValidationError<EmergencyRegistrationFormValues>["fields"],
		};
	}, []);

	const nonUnassignedVetOptions = useMemo(
		() => vetOptions.filter((option) => option.value !== "UNASSIGNED"),
		[vetOptions],
	);
	const soleVetOptionValue =
		nonUnassignedVetOptions.length === 1 && nonUnassignedVetOptions[0]
			? nonUnassignedVetOptions[0].value
			: null;

	const form = useAppForm<
		EmergencyRegistrationFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<EmergencyRegistrationFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: {
			...INITIAL_EMERGENCY_FORM_VALUES,
			veterinarianId:
				soleVetOptionValue ?? INITIAL_EMERGENCY_FORM_VALUES.veterinarianId,
		},
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmit: async ({ value }) => {
			setConflictMessage(null);
			setConflictMatchedOwner(null);

			const registerInput = mapEmergencyFormToRegisterInput(value);
			try {
				const registration =
					await registerEmergencyMutation.mutateAsync(registerInput);

				if (isQueueMode && onQueueSubmitRef.current) {
					setIsQueueSubmitting(true);
					try {
						const resolvedSpeciesCode =
							speciesCatalogRef.current.speciesCodeById.get(
								registerInput.petSpeciesId,
							) ?? null;
						await onQueueSubmitRef.current({
							registration,
							values: value,
							resolvedSpeciesCode,
						});
					} finally {
						setIsQueueSubmitting(false);
					}
				} else {
					onStandaloneSuccessRef.current?.(registration);
				}

				setOpenState(false);
			} catch (error) {
				const parsed = parseRpcError(error);
				if (parsed?.code === "CONFLICT") {
					const message = parseEmergencyConflictMessage(parsed.detail);
					setConflictMessage(message);
					form.setFieldMeta("phoneNumber", (prev) => ({
						isValidating: prev?.isValidating ?? false,
						isTouched: true,
						isBlurred: prev?.isBlurred ?? false,
						isDirty: prev?.isDirty ?? false,
						errorSourceMap: {
							...prev?.errorSourceMap,
							onSubmit: "form" as const,
						},
						_arrayVersion: prev?._arrayVersion ?? 0,
						_pendingValidationsCount: prev?._pendingValidationsCount ?? 0,
						errorMap: { ...prev?.errorMap, onSubmit: message },
					}));

					try {
						const existingResult = await queryClient.fetchQuery(
							getOwnersQuery({
								page: 1,
								limit: 5,
								search: registerInput.phoneNumber,
								sort: "created_at:desc",
							}),
						);
						const matched = matchOwnerByPhone(
							existingResult.data,
							registerInput.phoneNumber,
						);
						if (matched) {
							setConflictMatchedOwner(matched);
						}
					} catch {
						// Best-effort lookup; conflictMessage alert remains visible.
					}
					return;
				}

				if (parsed?.code === "UNPROCESSABLE_ENTITY") {
					const mapped = parseEmergencyUnprocessableError(parsed.detail);
					if (mapped) {
						form.setFieldMeta(mapped.field, (prev) => ({
							isValidating: prev?.isValidating ?? false,
							isTouched: true,
							isBlurred: prev?.isBlurred ?? false,
							isDirty: prev?.isDirty ?? false,
							errorSourceMap: {
								...prev?.errorSourceMap,
								onSubmit: "form" as const,
							},
							_arrayVersion: prev?._arrayVersion ?? 0,
							_pendingValidationsCount: prev?._pendingValidationsCount ?? 0,
							errorMap: { ...prev?.errorMap, onSubmit: mapped.message },
						}));
						return;
					}
					setConflictMessage(parsed.detail);
				}
			}
		},
	});

	const phoneValue = useStore(form.store, (state) => state.values.phoneNumber);
	const speciesQuickPick = useStore(
		form.store,
		(state) => state.values.speciesQuickPick,
	);
	const petSpeciesIdValue = useStore(
		form.store,
		(state) => state.values.petSpeciesId,
	);

	const cleanPhone = phoneValue.replace(/\D/g, "");
	const debouncedPhone = useDebouncedValue(cleanPhone, 400);
	const isPhoneLookupEnabled = open && /^[0-9]{9,10}$/.test(debouncedPhone);

	const phoneLookupQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 5,
			search: debouncedPhone,
			sort: "created_at:desc",
		}),
		enabled: isPhoneLookupEnabled,
		staleTime: 10_000,
	});

	const liveDuplicateOwner = useMemo(() => {
		if (!isPhoneLookupEnabled || !phoneLookupQuery.data) return null;
		return matchOwnerByPhone(phoneLookupQuery.data.data, debouncedPhone);
	}, [debouncedPhone, isPhoneLookupEnabled, phoneLookupQuery.data]);

	useEffect(() => {
		if (!open) {
			form.reset({
				...INITIAL_EMERGENCY_FORM_VALUES,
				veterinarianId:
					soleVetOptionValue ?? INITIAL_EMERGENCY_FORM_VALUES.veterinarianId,
			});
			setConflictMessage(null);
			setConflictMatchedOwner(null);
			return;
		}
		if (
			soleVetOptionValue !== null &&
			form.getFieldValue("veterinarianId") === "UNASSIGNED" &&
			!form.getFieldMeta("veterinarianId")?.isDirty
		) {
			form.setFieldValue("veterinarianId", soleVetOptionValue);
		}
	}, [form, open, soleVetOptionValue]);

	useEffect(() => {
		if (!open) return;
		if (
			speciesQuickPick === "DOG" &&
			speciesCatalog.dogSpeciesId !== null &&
			petSpeciesIdValue !== String(speciesCatalog.dogSpeciesId)
		) {
			form.setFieldValue("petSpeciesId", String(speciesCatalog.dogSpeciesId));
			return;
		}
		if (
			speciesQuickPick === "CAT" &&
			speciesCatalog.catSpeciesId !== null &&
			petSpeciesIdValue !== String(speciesCatalog.catSpeciesId)
		) {
			form.setFieldValue("petSpeciesId", String(speciesCatalog.catSpeciesId));
		}
	}, [
		form,
		open,
		petSpeciesIdValue,
		speciesCatalog.catSpeciesId,
		speciesCatalog.dogSpeciesId,
		speciesQuickPick,
	]);

	const handlePhoneInputChange = useCallback(
		(rawValue: string) => {
			setConflictMessage(null);
			setConflictMatchedOwner(null);
			form.setFieldValue(
				"phoneNumber",
				rawValue.replace(/\D/g, "").slice(0, 10),
			);
		},
		[form],
	);

	const selectSpeciesQuickPick = useCallback(
		(pick: EmergencySpeciesQuickPick) => {
			form.setFieldValue("speciesQuickPick", pick);
			if (pick === "DOG") {
				form.setFieldValue(
					"petSpeciesId",
					speciesCatalog.dogSpeciesId !== null
						? String(speciesCatalog.dogSpeciesId)
						: "",
				);
				return;
			}
			if (pick === "CAT") {
				form.setFieldValue(
					"petSpeciesId",
					speciesCatalog.catSpeciesId !== null
						? String(speciesCatalog.catSpeciesId)
						: "",
				);
				return;
			}
			form.setFieldValue("petSpeciesId", "");
		},
		[form, speciesCatalog.catSpeciesId, speciesCatalog.dogSpeciesId],
	);

	const openModal = useCallback(() => {
		setConflictMessage(null);
		setConflictMatchedOwner(null);
		setOpenState(true);
	}, [setOpenState]);

	const closeModal = useCallback(() => {
		if (isPending) return;
		setOpenState(false);
	}, [isPending, setOpenState]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isPending && !nextOpen) return;
			setOpenState(nextOpen);
		},
		[isPending, setOpenState],
	);

	const { refetch: refetchSpecies } = speciesQuery;
	const retryLoadSpecies = useCallback(() => {
		void refetchSpecies();
	}, [refetchSpecies]);

	const duplicateOwnerCandidate = conflictMatchedOwner ?? liveDuplicateOwner;
	const handleJumpToWalkInSearch = useCallback(() => {
		const targetPhone = duplicateOwnerCandidate?.phoneNumber ?? cleanPhone;
		setOpenState(false);
		onJumpRef.current?.(targetPhone);
	}, [cleanPhone, duplicateOwnerCandidate?.phoneNumber, setOpenState]);

	return {
		mode,
		isQueueMode,
		open,
		isPending,
		form,
		speciesQuickPick,
		dogSpeciesAvailable: speciesCatalog.dogSpeciesId !== null,
		catSpeciesAvailable: speciesCatalog.catSpeciesId !== null,
		isLoadingSpecies: speciesQuery.isPending,
		isLoadSpeciesError: speciesQuery.isError,
		otherSpeciesOptions: speciesCatalog.otherSpeciesOptions,
		vetOptions,
		conflictMessage,
		duplicateOwnerCandidate,
		openModal,
		closeModal,
		handleOpenChange,
		handlePhoneInputChange,
		selectSpeciesQuickPick,
		retryLoadSpecies,
		handleJumpToWalkInSearch,
	};
}
