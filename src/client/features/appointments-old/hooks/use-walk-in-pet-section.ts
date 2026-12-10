import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useWalkInContext } from "#/client/features/appointments-old/contexts/walk-in.context";
import { useWalkInStandardModalsContext } from "#/client/features/appointments-old/contexts/walk-in-standard-modals.context";
import {
	formatThaiShortTime,
	getPetStatusMeta,
	getQueueStatusLabel,
	getTemperamentMeta,
} from "#/client/features/appointments-old/models/queue.helpers";
import type {
	QueueEntryItem,
	QueueOwnerRecord,
	QueuePetRecord,
	TodayAppointmentItem,
} from "#/client/features/appointments-old/models/queue.model";
import type {
	PetOwnerBadgeTone,
	PetOwnerComboboxOwnerItem,
	PetOwnerComboboxPetItem,
} from "#/client/shared/hooks/use-pet-owner-combobox";
import { usePetOwnerCombobox } from "#/client/shared/hooks/use-pet-owner-combobox";

const AVAILABILITY_ORDER = {
	AVAILABLE: 0,
	HAS_APPOINTMENT: 1,
	IN_QUEUE: 2,
	UNAVAILABLE: 3,
} as const;

export function useWalkInPetSection() {
	const { owners, pets, queueEntries, todayAppointments } =
		useQueueBoardContext();
	const {
		searchQuery,
		setSearchQuery,
		selectedPetId,
		selectExistingPet,
		clearSelectedPet,
		selectedPetSummary,
		selectedPetAppointment,
		selectedPetActiveQueue,
		selectedPetUnavailableLabel,
		overrideAppointmentGuard,
		unlockAppointmentWalkIn,
		queueErrors,
		checkInTodayAppointment,
		openExistingQueue,
	} = useWalkInContext();
	const { openStandardNewClient, openStandardAddPet, openEmergencyFastTrack } =
		useWalkInStandardModalsContext();

	const ownerLookup = useMemo(() => {
		const map = new Map<number, QueueOwnerRecord>();
		for (const owner of owners) {
			map.set(owner.ownerId, owner);
		}
		return map;
	}, [owners]);

	const activeQueueByPetId = useMemo(() => {
		const map = new Map<number, QueueEntryItem>();
		for (const entry of queueEntries) {
			if (
				entry.queueStatus !== "COMPLETED" &&
				entry.queueStatus !== "CANCELLED"
			) {
				map.set(entry.petId, entry);
			}
		}
		return map;
	}, [queueEntries]);

	const pendingAppointmentByPetId = useMemo(() => {
		const map = new Map<number, TodayAppointmentItem>();
		for (const apt of todayAppointments) {
			if (
				apt.bookingStatus === "PENDING_CONFIRMATION" ||
				apt.bookingStatus === "CONFIRMED"
			) {
				map.set(apt.petId, apt);
			}
		}
		return map;
	}, [todayAppointments]);

	const petComboboxItems = useMemo<readonly PetOwnerComboboxPetItem[]>(() => {
		const items: PetOwnerComboboxPetItem[] = [];

		for (const pet of pets) {
			const owner = ownerLookup.get(pet.ownerId);
			if (!owner) continue;

			const statusMeta = getPetStatusMeta(pet.status);
			const activeQueue = activeQueueByPetId.get(pet.petId) ?? null;
			const pendingAppointment =
				pendingAppointmentByPetId.get(pet.petId) ?? null;

			let availabilityOrder: number = AVAILABILITY_ORDER.AVAILABLE;
			let badgeLabel: string | null = null;
			let badgeTone: PetOwnerBadgeTone | null = null;

			if (!statusMeta.canQueue) {
				availabilityOrder = AVAILABILITY_ORDER.UNAVAILABLE;
				badgeLabel = statusMeta.label;
				badgeTone = statusMeta.tone === "negative" ? "negative" : "ghost";
			} else if (activeQueue) {
				availabilityOrder = AVAILABILITY_ORDER.IN_QUEUE;
				badgeLabel = `อยู่ในคิว ${activeQueue.queueNumber} · ${getQueueStatusLabel(activeQueue.queueStatus)}`;
				badgeTone = "warning";
			} else if (pendingAppointment) {
				availabilityOrder = AVAILABILITY_ORDER.HAS_APPOINTMENT;
				badgeLabel = `มีนัด ${formatThaiShortTime(pendingAppointment.scheduledStartAt)} น.`;
				badgeTone = "info";
			}

			items.push({
				petId: pet.petId,
				ownerId: owner.ownerId,
				petCode: pet.petCode,
				petName: pet.petName,
				speciesName: pet.speciesName,
				speciesGroup: pet.speciesGroup,
				breedName: pet.breedName,
				ownerDisplayName: owner.displayName,
				ownerCode: owner.ownerCode,
				ownerPhoneNumber: owner.phoneNumber,
				disabled: !statusMeta.canQueue,
				badgeLabel,
				badgeTone,
				availabilityOrder,
			});
		}

		return items;
	}, [activeQueueByPetId, ownerLookup, pendingAppointmentByPetId, pets]);

	const ownerComboboxItems = useMemo<
		readonly PetOwnerComboboxOwnerItem[]
	>(() => {
		const petsByOwner = new Map<number, QueuePetRecord[]>();
		for (const pet of pets) {
			const bucket = petsByOwner.get(pet.ownerId) ?? [];
			bucket.push(pet);
			petsByOwner.set(pet.ownerId, bucket);
		}

		return owners.map((owner) => {
			const ownerPets = petsByOwner.get(owner.ownerId) ?? [];
			return {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				displayName: owner.displayName,
				phoneNumber: owner.phoneNumber,
				taxId: owner.taxId,
				petCount: ownerPets.length,
				petNamesPreview: ownerPets.map((item) => item.petName).join(", "),
			};
		});
	}, [owners, pets]);

	const handleSelectPetItem = useCallback(
		(petItem: PetOwnerComboboxPetItem) => {
			selectExistingPet(petItem.petId);
		},
		[selectExistingPet],
	);

	const petOwnerCombobox = usePetOwnerCombobox({
		pets: petComboboxItems,
		owners: ownerComboboxItems,
		searchQuery,
		onSearchQueryChange: setSearchQuery,
		onSelectPet: handleSelectPetItem,
		onAddPetForOwner: openStandardAddPet,
	});

	const selectedPetSafetyNotice = useMemo(() => {
		if (!selectedPetSummary) return null;
		const tempMeta = getTemperamentMeta(selectedPetSummary.temperament);
		const parts: string[] = [];
		if (tempMeta.requiresCaution) {
			parts.push(tempMeta.label);
		}
		if (selectedPetSummary.clinicalSafety.allergies.length > 0) {
			parts.push(
				`แพ้: ${selectedPetSummary.clinicalSafety.allergies.join(", ")}`,
			);
		}
		if (selectedPetSummary.clinicalSafety.criticalAlerts.length > 0) {
			parts.push(selectedPetSummary.clinicalSafety.criticalAlerts[0] ?? "");
		}
		return parts.length > 0 ? parts.join(" · ") : null;
	}, [selectedPetSummary]);

	const handleAddPetForSelectedOwner = useCallback(() => {
		if (!selectedPetSummary) return;
		openStandardAddPet(selectedPetSummary.ownerId);
	}, [openStandardAddPet, selectedPetSummary]);

	return {
		petOwnerCombobox,
		totalRegistryPetCount: petComboboxItems.length,
		selectedPetId,
		selectedPetSummary,
		selectedPetSafetyNotice,
		selectedPetAppointment,
		selectedPetActiveQueue,
		selectedPetUnavailableLabel,
		overrideAppointmentGuard,
		selectedPetError: queueErrors.selectedPet,
		handleOpenNewClientModal: openStandardNewClient,
		handleOpenEmergencyClientModal: openEmergencyFastTrack,
		handleClearSelectedPet: clearSelectedPet,
		handleAddPetForSelectedOwner,
		handleCheckInAppointment: checkInTodayAppointment,
		handleUnlockAppointmentWalkIn: unlockAppointmentWalkIn,
		handleOpenExistingQueue: openExistingQueue,
	};
}
