import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	getOwnerDisplayName,
	isIncompleteEmergencyOwner,
} from "#/client/shared/helpers/owner-display.helper";
import {
	formatPetOwnerDisplayName,
	formatPetSexLabel,
	formatPetStatusShortLabel,
	formatReproductiveStatusLabel,
	formatSpeciesDisplayLabel,
	formatTemperamentGuidance,
	formatTemperamentLabel,
	getPetStatusQueueMeta,
	getPetTemperamentMeta,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import type { PetOwnerComboboxPetItem } from "#/client/shared/hooks/use-pet-owner-combobox";
import { usePetOwnerCombobox } from "#/client/shared/hooks/use-pet-owner-combobox";
import type { EncounterPatientSnapshotInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";
import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import {
	directEmergencyFormSchema,
	INITIAL_DIRECT_EMERGENCY_FORM_VALUES,
} from "../models/encounters-forms.model";
import { useEncounterActions } from "./use-encounters";

export const DIRECT_EMERGENCY_FORM_ID = "direct-emergency-encounter-form";

export interface SelectedDirectEmergencyPatient {
	readonly petId: number;
	readonly ownerId: number;
	readonly petName: string;
	readonly petCode: string;
	readonly speciesBreedLabel: string;
	readonly sexReproLabel: string;
	readonly weightLabel: string | null;
	readonly petStatus: PetStatusDto;
	readonly ownerName: string;
	readonly formattedOwnerPhone: string;
	readonly statusWarning: string | null;
	readonly clinicalCaution: string | null;
	readonly snapshot: EncounterPatientSnapshotInput;
}

function buildSnapshotFromPetListItem(
	pet: PetListItem,
	owner: OwnerListItem | undefined,
): EncounterPatientSnapshotInput {
	const ownerDisplayName = owner
		? getOwnerDisplayName(owner)
		: formatPetOwnerDisplayName(pet.owner);
	return {
		petId: pet.petId,
		petCode: pet.petCode,
		petName: pet.petName,
		speciesName: formatSpeciesDisplayLabel(pet.speciesCode),
		speciesGroup: resolveCoreSpeciesGroupFromCode(pet.speciesCode),
		breedName: pet.breedCode?.trim() || "ไม่ระบุสายพันธุ์",
		petStatus: pet.status,
		ownerId: pet.owner.ownerId,
		ownerCode:
			owner?.ownerCode ?? `OWN-${String(pet.owner.ownerId).padStart(4, "0")}`,
		ownerName: ownerDisplayName,
		ownerPhone: owner?.phoneNumber ?? pet.owner.phoneNumber,
		ownerIsJuristic: owner?.ownerType === "JURISTIC",
		registrationCompleteness:
			owner && isIncompleteEmergencyOwner(owner)
				? "EMERGENCY_MINIMAL"
				: "COMPLETE",
		allergyAssessmentStatus: "UNASSESSED",
		conditionAssessmentStatus: "UNASSESSED",
	};
}

function buildSnapshotFromPetDetail(
	detail: PetDetailResponse,
): SelectedDirectEmergencyPatient {
	const ownerName = formatPetOwnerDisplayName(detail.owner);
	const speciesName = formatSpeciesDisplayLabel(detail.speciesCode);
	const breedName = detail.breedCode?.trim() || "ไม่ระบุสายพันธุ์";
	const sexLabel = formatPetSexLabel(detail.sex);
	const reproLabel = formatReproductiveStatusLabel(detail.reproductiveStatus);
	const weightLabel =
		detail.latestWeightKg !== null ? `${detail.latestWeightKg} กก.` : null;
	const temperamentMeta = getPetTemperamentMeta(detail.temperament);
	const cautionParts: string[] = [];
	if (temperamentMeta.requiresCaution) {
		cautionParts.push(
			`${formatTemperamentLabel(detail.temperament)}: ${formatTemperamentGuidance(detail.temperament)}`,
		);
	}
	if (detail.initialAllergyHistory?.trim()) {
		cautionParts.push(`ประวัติแพ้: ${detail.initialAllergyHistory.trim()}`);
	}
	if (detail.initialMedicalHistory?.trim()) {
		cautionParts.push(`โรค/ประวัติเดิม: ${detail.initialMedicalHistory.trim()}`);
	}

	return {
		petId: detail.petId,
		ownerId: detail.owner.ownerId,
		petName: detail.petName,
		petCode: detail.petCode,
		speciesBreedLabel: `${speciesName} · ${breedName}`,
		sexReproLabel: `${sexLabel} (${reproLabel})`,
		weightLabel,
		petStatus: detail.status,
		ownerName,
		formattedOwnerPhone:
			formatPhoneNumber(detail.owner.phoneNumber) || "ไม่ระบุเบอร์",
		statusWarning:
			detail.status !== "ACTIVE"
				? `สถานะสัตว์เลี้ยงปัจจุบันคือ "${formatPetStatusShortLabel(detail.status)}" กรุณาตรวจสอบก่อนยืนยัน`
				: null,
		clinicalCaution: cautionParts.length > 0 ? cautionParts.join(" · ") : null,
		snapshot: {
			petId: detail.petId,
			petCode: detail.petCode,
			petName: detail.petName,
			speciesName,
			speciesGroup: resolveCoreSpeciesGroupFromCode(detail.speciesCode),
			breedName,
			petStatus: detail.status,
			ownerId: detail.owner.ownerId,
			ownerCode: detail.owner.ownerCode,
			ownerName,
			ownerPhone: detail.owner.phoneNumber,
			ownerIsJuristic: detail.owner.ownerType === "JURISTIC",
			registrationCompleteness: "EMERGENCY_MINIMAL",
			allergyAssessmentStatus: detail.initialAllergyHistory
				? "HAS_ALLERGIES"
				: "UNASSESSED",
			conditionAssessmentStatus: detail.initialMedicalHistory
				? "HAS_CONDITIONS"
				: "UNASSESSED",
		},
	};
}

export function useDirectEmergencyEncounterSheet() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const {
		directEmergencyOpen,
		setDirectEmergencyOpen,
		switchDirectEmergencyToQuickReg,
		pendingRegisteredEmergency,
		consumePendingRegisteredEmergency,
	} = useEncountersOverlayContext();
	const { createDirectEmergencyEncounter, isCreatingDirectEmergency } =
		useEncounterActions();

	const [lookupSearch, setLookupSearch] = useState("");
	const debouncedLookup = useDebouncedValue(lookupSearch.trim(), 300);
	const normalizedSearch =
		debouncedLookup.length > 0 ? debouncedLookup : undefined;

	const [selectedPatient, setSelectedPatient] =
		useState<SelectedDirectEmergencyPatient | null>(null);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [isLoadingNewPet, setIsLoadingNewPet] = useState(false);

	const ownersQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 100,
			sort: "created_at:desc",
			search: normalizedSearch,
		}),
		enabled: directEmergencyOpen,
		placeholderData: keepPreviousData,
	});

	const petsQuery = useQuery({
		...getPetsQuery({
			page: 1,
			limit: 100,
			sort: "id:desc",
			search: normalizedSearch,
		}),
		enabled: directEmergencyOpen,
		placeholderData: keepPreviousData,
	});

	const rosterQuery = useQuery({
		...getEmployeeRosterQuery(),
		enabled: directEmergencyOpen,
	});

	const queueQuery = useQuery({
		...getQueueBoardQuery(),
		enabled: directEmergencyOpen,
	});

	const vetOptions = useMemo<readonly AppFormSelectOption[]>(() => {
		const activeRosterVets = (rosterQuery.data?.employees ?? [])
			.filter(
				(emp) =>
					(emp.role === "CLINIC_OWNER" || emp.role === "VETERINARIAN") &&
					emp.status === "ACTIVE",
			)
			.map((emp) => ({ value: String(emp.employeeId), label: emp.fullName }));

		if (activeRosterVets.length > 0) {
			return activeRosterVets;
		}
		return (queueQuery.data?.vets ?? []).map((vet) => ({
			value: String(vet.employeeId),
			label: vet.fullName,
		}));
	}, [queueQuery.data?.vets, rosterQuery.data?.employees]);

	const soleVetOptionValue =
		vetOptions.length === 1 && vetOptions[0] ? vetOptions[0].value : null;

	const submitContextRef = useRef({
		selectedPatient,
		createDirectEmergencyEncounter,
		setDirectEmergencyOpen,
		navigate,
	});
	submitContextRef.current = {
		selectedPatient,
		createDirectEmergencyEncounter,
		setDirectEmergencyOpen,
		navigate,
	};

	const form = useAppForm({
		defaultValues: {
			...INITIAL_DIRECT_EMERGENCY_FORM_VALUES,
			veterinarianId:
				soleVetOptionValue ??
				INITIAL_DIRECT_EMERGENCY_FORM_VALUES.veterinarianId,
		},
		validators: {
			onSubmit: directEmergencyFormSchema,
		},
		onSubmit: async ({ value }) => {
			setSubmitError(null);
			const activePatient = submitContextRef.current.selectedPatient;
			if (!activePatient) {
				setSubmitError("กรุณาเลือกสัตว์เลี้ยงก่อนเปิดเคสฉุกเฉิน");
				return;
			}

			try {
				const result =
					await submitContextRef.current.createDirectEmergencyEncounter({
						petId: activePatient.petId,
						ownerId: activePatient.ownerId,
						veterinarianId: Number(value.veterinarianId),
						chiefComplaint: value.chiefComplaint.trim(),
						patientSnapshot: activePatient.snapshot,
					});
				submitContextRef.current.setDirectEmergencyOpen(false);
				void submitContextRef.current.navigate({
					to: "/encounters/$encounterId",
					params: { encounterId: String(result.encounter.encounterId) },
				});
			} catch (error) {
				setSubmitError(
					error instanceof Error ? error.message : "ไม่สามารถเปิดเคสฉุกเฉินตรงได้",
				);
			}
		},
	});

	useEffect(() => {
		if (!directEmergencyOpen) {
			setLookupSearch("");
			setSelectedPatient(null);
			setSubmitError(null);
			setIsLoadingNewPet(false);
			form.reset({
				...INITIAL_DIRECT_EMERGENCY_FORM_VALUES,
				veterinarianId:
					soleVetOptionValue ??
					INITIAL_DIRECT_EMERGENCY_FORM_VALUES.veterinarianId,
			});
			return;
		}
		if (
			soleVetOptionValue !== null &&
			form.getFieldValue("veterinarianId") === "" &&
			!form.getFieldMeta("veterinarianId")?.isDirty
		) {
			form.setFieldValue("veterinarianId", soleVetOptionValue);
		}
	}, [directEmergencyOpen, form, soleVetOptionValue]);

	useEffect(() => {
		if (!directEmergencyOpen || !pendingRegisteredEmergency) {
			return;
		}

		let cancelled = false;
		setIsLoadingNewPet(true);

		void queryClient
			.fetchQuery(getPetByIdQuery(pendingRegisteredEmergency.petId))
			.then((detail) => {
				if (cancelled) return;
				const nextPatient = buildSnapshotFromPetDetail(detail);
				setSelectedPatient(nextPatient);
				form.setFieldValue("petId", String(nextPatient.petId));
				setSubmitError(null);
			})
			.catch(() => {
				if (cancelled) return;
				setSubmitError(
					"ลงทะเบียนฉุกเฉินสำเร็จแล้ว แต่โหลดข้อมูลสัตว์ไม่สำเร็จ กรุณาค้นหาชื่อสัตว์ในช่องด้านบน",
				);
			})
			.finally(() => {
				if (!cancelled) {
					setIsLoadingNewPet(false);
					consumePendingRegisteredEmergency();
				}
			});

		return () => {
			cancelled = true;
		};
	}, [
		consumePendingRegisteredEmergency,
		directEmergencyOpen,
		form,
		pendingRegisteredEmergency,
		queryClient,
	]);

	const ownersById = useMemo(() => {
		const map = new Map<number, OwnerListItem>();
		for (const owner of ownersQuery.data?.data ?? []) {
			map.set(owner.ownerId, owner);
		}
		return map;
	}, [ownersQuery.data?.data]);

	const petsById = useMemo(() => {
		const map = new Map<number, PetListItem>();
		for (const pet of petsQuery.data?.data ?? []) {
			map.set(pet.petId, pet);
		}
		return map;
	}, [petsQuery.data?.data]);

	const comboboxPets = useMemo<readonly PetOwnerComboboxPetItem[]>(() => {
		return (petsQuery.data?.data ?? []).map((pet) => {
			const owner = ownersById.get(pet.owner.ownerId);
			const ownerDisplayName = owner
				? getOwnerDisplayName(owner)
				: formatPetOwnerDisplayName(pet.owner);
			const statusMeta = getPetStatusQueueMeta(pet.status);
			const isDeceased = pet.status === "DECEASED";
			const badgeTone =
				statusMeta.tone === "success" ? ("ghost" as const) : statusMeta.tone;

			return {
				petId: pet.petId,
				ownerId: pet.owner.ownerId,
				petCode: pet.petCode,
				petName: pet.petName,
				speciesName: formatSpeciesDisplayLabel(pet.speciesCode),
				speciesGroup: resolveCoreSpeciesGroupFromCode(pet.speciesCode),
				breedName: pet.breedCode?.trim() || "ไม่ระบุสายพันธุ์",
				ownerDisplayName,
				ownerCode: owner?.ownerCode ?? "",
				ownerPhoneNumber: owner?.phoneNumber ?? pet.owner.phoneNumber,
				disabled: isDeceased,
				badgeLabel: pet.status !== "ACTIVE" ? statusMeta.label : null,
				badgeTone: pet.status !== "ACTIVE" ? badgeTone : null,
				availabilityOrder: isDeceased ? 2 : pet.status === "ACTIVE" ? 0 : 1,
			};
		});
	}, [ownersById, petsQuery.data?.data]);

	const handleSelectPetItem = useCallback(
		(petItem: PetOwnerComboboxPetItem) => {
			const pet = petsById.get(petItem.petId);
			if (!pet) return;
			const owner = ownersById.get(pet.owner.ownerId);
			const snapshot = buildSnapshotFromPetListItem(pet, owner);
			const reproLabel = formatReproductiveStatusLabel(pet.reproductiveStatus);
			const weightLabel =
				pet.latestWeightKg !== null ? `${pet.latestWeightKg} กก.` : null;

			setSelectedPatient({
				petId: pet.petId,
				ownerId: pet.owner.ownerId,
				petName: snapshot.petName,
				petCode: snapshot.petCode,
				speciesBreedLabel: `${snapshot.speciesName} · ${snapshot.breedName}`,
				sexReproLabel: reproLabel,
				weightLabel,
				petStatus: pet.status,
				ownerName: snapshot.ownerName,
				formattedOwnerPhone:
					formatPhoneNumber(snapshot.ownerPhone) || "ไม่ระบุเบอร์",
				statusWarning:
					pet.status !== "ACTIVE"
						? `สถานะสัตว์เลี้ยงปัจจุบันคือ "${formatPetStatusShortLabel(pet.status)}" กรุณาตรวจสอบก่อนยืนยัน`
						: null,
				clinicalCaution: null,
				snapshot,
			});
			form.setFieldValue("petId", String(pet.petId));
			setSubmitError(null);
		},
		[form, ownersById, petsById],
	);

	const combobox = usePetOwnerCombobox({
		pets: comboboxPets,
		owners: [],
		searchQuery: lookupSearch,
		onSearchQueryChange: setLookupSearch,
		onSelectPet: handleSelectPetItem,
	});

	const clearSelectedPatient = useCallback(() => {
		setSelectedPatient(null);
		form.setFieldValue("petId", "");
	}, [form]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isCreatingDirectEmergency && !nextOpen) return;
			setDirectEmergencyOpen(nextOpen);
		},
		[isCreatingDirectEmergency, setDirectEmergencyOpen],
	);

	return {
		formId: DIRECT_EMERGENCY_FORM_ID,
		form,
		open: directEmergencyOpen,
		onOpenChange: handleOpenChange,
		combobox,
		selectedPatient,
		clearSelectedPatient,
		isLoadingPets: petsQuery.isFetching || ownersQuery.isFetching,
		isLoadingNewPet,
		vetOptions,
		submitError,
		isSubmitting: isCreatingDirectEmergency,
		switchToQuickEmergencyRegistration: switchDirectEmergencyToQuickReg,
	};
}
