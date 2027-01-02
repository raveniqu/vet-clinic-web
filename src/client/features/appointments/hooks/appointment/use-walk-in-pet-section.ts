import { useCallback, useMemo, useRef } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/appointment/walk-in-case.context";
import { useWalkInRegistrationContext } from "#/client/features/appointments/contexts/appointment/walk-in-registration.context";
import { useWalkInDialogTriggersContext } from "#/client/features/appointments/contexts/appointment/walk-in-registration-dialogs-host";
import {
	mapOwnerListItemToSnapshot,
	mapOwnerListItemToSummary,
} from "#/client/features/pets/models/pet-form.model";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import { mapRegistryPetToPatientSnapshotState } from "#/client/shared/helpers/patient-snapshot-mapper.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import type {
	PetOwnerComboboxOwnerItem,
	PetOwnerComboboxPetItem,
} from "#/client/shared/hooks/use-pet-owner-combobox";
import { usePetOwnerCombobox } from "#/client/shared/hooks/use-pet-owner-combobox";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "./use-appointments";

export function useWalkInPetSection() {
	const { closeWalkInSheet, openAppointmentDetail, openEmergencyModal } =
		useAppointmentOverlayContext();
	const {
		selectedPet,
		selectPet,
		clearSelectedPet,
		walkInSearchQuery,
		setWalkInSearchQuery,
		lockReason,
		existingInServiceAppointment,
		pendingTodayAppointment,
	} = useWalkInCaseContext();
	const {
		owners,
		pets,
		ownersById,
		petsById,
		isLoading,
		isError,
		fetchPetDetailOrNull,
		refetchDirectory,
	} = useWalkInRegistrationContext();
	const { openCreateOwnerDialog, openCreatePetDialog } =
		useWalkInDialogTriggersContext();
	const { todayIso, appointments } = useAppointmentsBoardData();
	const { startAppointmentService, isStartingService } =
		useAppointmentActions();

	const selectedPetIdRef = useRef<number | null>(null);
	selectedPetIdRef.current = selectedPet?.petSnapshot.petId ?? null;

	const inServiceByPetId = useMemo(() => {
		const map = new Map<number, string>();
		for (const apt of appointments) {
			if (
				apt.appointmentDate === todayIso &&
				apt.bookingStatus === "IN_SERVICE"
			) {
				map.set(apt.petId, apt.linkedEncounterNumber ?? apt.appointmentNumber);
			}
		}
		return map;
	}, [appointments, todayIso]);

	const pendingTodayByPetId = useMemo(() => {
		const map = new Map<number, string>();
		for (const apt of appointments) {
			if (
				apt.appointmentDate === todayIso &&
				(apt.bookingStatus === "PENDING_CONFIRMATION" ||
					apt.bookingStatus === "CONFIRMED")
			) {
				map.set(apt.petId, apt.appointmentNumber);
			}
		}
		return map;
	}, [appointments, todayIso]);

	const comboboxPets = useMemo<readonly PetOwnerComboboxPetItem[]>(() => {
		return pets.map((pet) => {
			const owner = ownersById.get(pet.owner.ownerId);
			const ownerDisplayName = owner
				? getOwnerDisplayName(owner)
				: getOwnerDisplayName({
						ownerType:
							pet.owner.prefix === "COMMERCIAL" ||
							pet.owner.prefix === "NON_PROFIT" ||
							pet.owner.prefix === "OTHER"
								? "JURISTIC"
								: "INDIVIDUAL",
						prefix: pet.owner.prefix,
						firstName: pet.owner.firstName,
						lastName: pet.owner.lastName,
					});

			const inServiceCode = inServiceByPetId.get(pet.petId);
			const pendingCode = pendingTodayByPetId.get(pet.petId);
			const isUnavailable = pet.status !== "ACTIVE";

			let badgeLabel: string | null = null;
			let badgeTone: PetOwnerComboboxPetItem["badgeTone"] = null;
			let availabilityOrder = 0;

			if (isUnavailable) {
				badgeLabel = "ไม่พร้อมใช้งาน";
				badgeTone = "negative";
				availabilityOrder = 3;
			} else if (inServiceCode) {
				badgeLabel = `กำลังตรวจ (${inServiceCode})`;
				badgeTone = "warning";
				availabilityOrder = 2;
			} else if (pendingCode) {
				badgeLabel = "มีนัดหมายวันนี้";
				badgeTone = "info";
				availabilityOrder = 1;
			}

			return {
				petId: pet.petId,
				ownerId: pet.owner.ownerId,
				petCode: pet.petCode,
				petName: pet.petName,
				speciesName: formatSpeciesDisplayLabel(pet.speciesCode),
				speciesGroup: resolveCoreSpeciesGroupFromCode(pet.speciesCode),
				breedName: pet.breedCode?.trim() || "ไม่ระบุ",
				ownerDisplayName,
				ownerCode: owner?.ownerCode ?? `OWN-${pet.owner.ownerId}`,
				ownerPhoneNumber: pet.owner.phoneNumber,
				disabled: false,
				badgeLabel,
				badgeTone,
				availabilityOrder,
			};
		});
	}, [inServiceByPetId, ownersById, pendingTodayByPetId, pets]);

	const comboboxOwners = useMemo<readonly PetOwnerComboboxOwnerItem[]>(() => {
		const petsByOwner = new Map<number, string[]>();
		for (const pet of pets) {
			const existing = petsByOwner.get(pet.owner.ownerId) ?? [];
			existing.push(pet.petName);
			petsByOwner.set(pet.owner.ownerId, existing);
		}

		return owners.map((owner) => {
			const ownedNames = petsByOwner.get(owner.ownerId) ?? [];
			return {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				displayName: getOwnerDisplayName(owner),
				phoneNumber: owner.phoneNumber,
				taxId: owner.taxId,
				petCount: ownedNames.length,
				petNamesPreview:
					ownedNames.length > 0 ? ownedNames.slice(0, 3).join(", ") : "",
			};
		});
	}, [owners, pets]);

	const handleSelectComboboxPet = useCallback(
		(petItem: PetOwnerComboboxPetItem) => {
			selectedPetIdRef.current = petItem.petId;
			const pet = petsById.get(petItem.petId);
			if (!pet) return;
			const owner = ownersById.get(pet.owner.ownerId) ?? null;

			selectPet(mapRegistryPetToPatientSnapshotState(pet, null, owner));
			void fetchPetDetailOrNull(pet.petId).then((detail) => {
				if (selectedPetIdRef.current !== pet.petId || !detail) return;
				selectPet(mapRegistryPetToPatientSnapshotState(pet, detail, owner));
			});
		},
		[fetchPetDetailOrNull, ownersById, petsById, selectPet],
	);

	const handleAddPetForOwner = useCallback(
		(ownerId: number) => {
			const owner = ownersById.get(ownerId);
			if (!owner) {
				openCreatePetDialog();
				return;
			}
			openCreatePetDialog({
				initialOwnerSummary: mapOwnerListItemToSummary(owner),
				initialOwnerDetail: mapOwnerListItemToSnapshot(owner),
				lockOwner: true,
			});
		},
		[openCreatePetDialog, ownersById],
	);

	const comboboxController = usePetOwnerCombobox({
		pets: comboboxPets,
		owners: comboboxOwners,
		searchQuery: walkInSearchQuery,
		onSearchQueryChange: setWalkInSearchQuery,
		onSelectPet: handleSelectComboboxPet,
		onAddPetForOwner: handleAddPetForOwner,
	});

	const handleOpenExistingAppointment = useCallback(() => {
		if (!existingInServiceAppointment) return;
		closeWalkInSheet();
		openAppointmentDetail(existingInServiceAppointment.appointmentId);
	}, [closeWalkInSheet, existingInServiceAppointment, openAppointmentDetail]);

	const handleStartPendingAppointment = useCallback(async () => {
		if (!pendingTodayAppointment || isStartingService) return;
		const result = await startAppointmentService({
			appointmentId: pendingTodayAppointment.appointmentId,
		});
		closeWalkInSheet();
		openAppointmentDetail(result.appointment.appointmentId);
	}, [
		closeWalkInSheet,
		isStartingService,
		openAppointmentDetail,
		pendingTodayAppointment,
		startAppointmentService,
	]);

	const handleOpenEmergencyModal = useCallback(() => {
		closeWalkInSheet();
		openEmergencyModal();
	}, [closeWalkInSheet, openEmergencyModal]);

	const handleOpenNewPetDialog = useCallback(() => {
		openCreatePetDialog();
	}, [openCreatePetDialog]);

	return {
		selectedPet,
		clearSelectedPet,
		lockReason,
		existingInServiceAppointment,
		pendingTodayAppointment,
		isDirectoryLoading: isLoading,
		isDirectoryError: isError,
		refetchDirectory,
		comboboxController,
		isStartingService,
		openCreateOwnerDialog,
		handleOpenNewPetDialog,
		handleOpenExistingAppointment,
		handleStartPendingAppointment,
		handleOpenEmergencyModal,
	};
}
