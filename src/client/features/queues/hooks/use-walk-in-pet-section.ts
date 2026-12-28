import { useCallback, useMemo, useRef } from "react";
import {
	mapOwnerListItemToSnapshot,
	mapOwnerListItemToSummary,
} from "#/client/features/pets/models/pet-form.model";
import { useQueueOverlayContext } from "#/client/features/queues/contexts/queue-overlay.context";
import { useWalkInCaseContext } from "#/client/features/queues/contexts/walk-in-case.context";
import { useWalkInRegistrationContext } from "#/client/features/queues/contexts/walk-in-registration.context";
import { useWalkInDialogTriggersContext } from "#/client/features/queues/contexts/walk-in-registration-dialogs-host";
import { mapEmergencyClientToWalkInState } from "#/client/features/queues/helpers/queue-form-mapper.helper";
import {
	APPOINTMENT_DOMAIN_CAPABILITIES,
	APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS,
} from "#/client/shared/helpers/domain-capabilities.helper";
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
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useWalkInPetSection() {
	const { closeWalkInSheet, openQueueDetail } = useQueueOverlayContext();
	const {
		selectedPet,
		selectPet,
		clearSelectedPet,
		walkInSearchQuery,
		setWalkInSearchQuery,
		setEmergencyModalOpen,
		lockReason,
		existingActiveQueue,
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
	const {
		activeQueueByPetId,
		pendingAppointmentByPetId,
		emergencyClients,
		emergencyClientsByPetId,
	} = useQueueBoardData();
	const { checkInAppointment, isCheckingIn } = useQueueActions();

	const selectedPetIdRef = useRef<number | null>(null);
	selectedPetIdRef.current = selectedPet?.petSnapshot.petId ?? null;

	const comboboxPets = useMemo<readonly PetOwnerComboboxPetItem[]>(() => {
		const registryItems: PetOwnerComboboxPetItem[] = pets.map((pet) => {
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

			const activeQueue = activeQueueByPetId.get(pet.petId);
			const pendingApt = pendingAppointmentByPetId.get(pet.petId);
			const isUnavailable = pet.status !== "ACTIVE";

			let badgeLabel: string | null = null;
			let badgeTone: PetOwnerComboboxPetItem["badgeTone"] = null;
			let availabilityOrder = 0;

			if (isUnavailable) {
				badgeLabel = "ไม่พร้อมใช้งาน";
				badgeTone = "negative";
				availabilityOrder = 3;
			} else if (activeQueue) {
				badgeLabel = `อยู่ในคิว ${activeQueue.queueNumber}`;
				badgeTone = "warning";
				availabilityOrder = 2;
			} else if (pendingApt) {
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

		const registryIds = new Set(pets.map((pet) => pet.petId));
		const emergencyItems: PetOwnerComboboxPetItem[] = emergencyClients
			.filter((client) => !registryIds.has(client.petId))
			.map((client) => {
				const activeQueue = activeQueueByPetId.get(client.petId);
				return {
					petId: client.petId,
					ownerId: client.ownerId,
					petCode: client.petCode,
					petName: client.petName,
					speciesName: client.speciesName,
					speciesGroup: client.speciesGroup,
					breedName: client.breedName,
					ownerDisplayName: client.ownerName,
					ownerCode: client.ownerCode,
					ownerPhoneNumber: client.ownerPhone,
					disabled: false,
					badgeLabel: activeQueue
						? `อยู่ในคิว ${activeQueue.queueNumber}`
						: client.registrationCompleteness === "EMERGENCY_MINIMAL"
							? "เคสฉุกเฉิน"
							: null,
					badgeTone: activeQueue ? "warning" : "ghost",
					availabilityOrder: activeQueue ? 2 : 0,
				};
			});

		return [...registryItems, ...emergencyItems];
	}, [
		activeQueueByPetId,
		emergencyClients,
		ownersById,
		pendingAppointmentByPetId,
		pets,
	]);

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

			const emergencyRecord = emergencyClientsByPetId.get(petItem.petId);
			if (emergencyRecord) {
				selectPet(mapEmergencyClientToWalkInState(emergencyRecord));
				return;
			}

			const pet = petsById.get(petItem.petId);
			if (!pet) return;
			const owner = ownersById.get(pet.owner.ownerId) ?? null;

			selectPet(mapRegistryPetToPatientSnapshotState(pet, null, owner));
			void fetchPetDetailOrNull(pet.petId).then((detail) => {
				if (selectedPetIdRef.current !== pet.petId || !detail) return;
				selectPet(mapRegistryPetToPatientSnapshotState(pet, detail, owner));
			});
		},
		[
			emergencyClientsByPetId,
			fetchPetDetailOrNull,
			ownersById,
			petsById,
			selectPet,
		],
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

	const handleOpenExistingQueue = useCallback(() => {
		if (!existingActiveQueue) return;
		closeWalkInSheet();
		openQueueDetail(existingActiveQueue.queueEntryId);
	}, [closeWalkInSheet, existingActiveQueue, openQueueDetail]);

	const handleCheckInPendingAppointment = useCallback(async () => {
		if (!pendingTodayAppointment || isCheckingIn) return;
		const result = await checkInAppointment({
			appointmentId: pendingTodayAppointment.appointmentId,
			priorityLevel: "NORMAL",
			veterinarianId: pendingTodayAppointment.veterinarianId,
			notes: null,
		});
		closeWalkInSheet();
		openQueueDetail(result.queueEntry.queueEntryId);
	}, [
		checkInAppointment,
		closeWalkInSheet,
		isCheckingIn,
		openQueueDetail,
		pendingTodayAppointment,
	]);

	const handleOpenEmergencyModal = useCallback(() => {
		setEmergencyModalOpen(true);
	}, [setEmergencyModalOpen]);

	const handleOpenNewPetDialog = useCallback(() => {
		openCreatePetDialog();
	}, [openCreatePetDialog]);

	return {
		selectedPet,
		clearSelectedPet,
		lockReason,
		existingActiveQueue,
		pendingTodayAppointment,
		isDirectoryLoading: isLoading,
		isDirectoryError: isError,
		refetchDirectory,
		comboboxController,
		isCheckingIn,
		clinicalSafetyPromotionNote:
			APPOINTMENT_DOMAIN_CAPABILITIES.enableD03ClinicalSafetyPromotion
				? null
				: APPOINTMENT_DOMAIN_CAPABILITY_TOOLTIPS.d03ClinicalSafetyPromotion,
		openCreateOwnerDialog,
		handleOpenNewPetDialog,
		handleOpenExistingQueue,
		handleCheckInPendingAppointment,
		handleOpenEmergencyModal,
	};
}
