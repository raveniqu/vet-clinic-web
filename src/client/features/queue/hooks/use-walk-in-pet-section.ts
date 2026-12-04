import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { useWalkInContext } from "#/client/features/queue/contexts/walk-in.context";
import {
	formatThaiShortTime,
	getPetStatusMeta,
	getQueueStatusLabel,
	getTemperamentMeta,
} from "#/client/features/queue/models/queue.helpers";
import type {
	QueueEntryItem,
	QueueOwnerRecord,
	QueuePetRecord,
	TodayAppointmentItem,
} from "#/client/features/queue/models/queue.model";
import type {
	WalkInLookupGroup,
	WalkInLookupOption,
	WalkInOwnerSearchResultItem,
	WalkInPetAvailability,
	WalkInPetSearchResultItem,
} from "#/client/features/queue/models/walk-in.model";

const AVAILABILITY_ORDER: Record<WalkInPetAvailability, number> = {
	AVAILABLE: 0,
	HAS_APPOINTMENT: 1,
	IN_QUEUE: 2,
	UNAVAILABLE: 3,
};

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
		openNewClientModal,
		openAddPetModal,
		checkInTodayAppointment,
		openExistingQueue,
	} = useWalkInContext();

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

	const allPetSearchItems = useMemo<
		readonly WalkInPetSearchResultItem[]
	>(() => {
		const items: WalkInPetSearchResultItem[] = [];

		for (const pet of pets) {
			const owner = ownerLookup.get(pet.ownerId);
			if (!owner) continue;

			const statusMeta = getPetStatusMeta(pet.status);
			const activeQueue = activeQueueByPetId.get(pet.petId) ?? null;
			const pendingAppointment =
				pendingAppointmentByPetId.get(pet.petId) ?? null;
			const tempMeta = getTemperamentMeta(pet.demographics.temperament);

			let availability: WalkInPetAvailability = "AVAILABLE";
			let badgeLabel: string | null = null;
			let badgeTone: WalkInPetSearchResultItem["badgeTone"] = null;

			if (!statusMeta.canQueue) {
				availability = "UNAVAILABLE";
				badgeLabel = statusMeta.label;
				badgeTone = statusMeta.tone === "negative" ? "negative" : "ghost";
			} else if (activeQueue) {
				availability = "IN_QUEUE";
				badgeLabel = `อยู่ในคิว ${activeQueue.queueNumber} · ${getQueueStatusLabel(activeQueue.queueStatus)}`;
				badgeTone = "warning";
			} else if (pendingAppointment) {
				availability = "HAS_APPOINTMENT";
				badgeLabel = `มีนัด ${formatThaiShortTime(pendingAppointment.scheduledStartAt)} น.`;
				badgeTone = "info";
			}

			items.push({
				pet,
				owner,
				availability,
				badgeLabel,
				badgeTone,
				activeQueue,
				pendingAppointment,
				temperamentCautionLabel: tempMeta.requiresCaution
					? tempMeta.label
					: null,
				isDisabledInCombobox: !statusMeta.canQueue,
			});
		}

		return items.sort(
			(a, b) =>
				AVAILABILITY_ORDER[a.availability] - AVAILABILITY_ORDER[b.availability],
		);
	}, [activeQueueByPetId, ownerLookup, pendingAppointmentByPetId, pets]);

	const allOwnerSearchItems = useMemo<
		readonly WalkInOwnerSearchResultItem[]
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
				owner,
				petCount: ownerPets.length,
				petNamesPreview: ownerPets.map((item) => item.petName).join(", "),
			};
		});
	}, [owners, pets]);

	const normalizedQuery = searchQuery.trim().toLowerCase();

	const lookupGroups = useMemo<readonly WalkInLookupGroup[]>(() => {
		const filteredPets = normalizedQuery
			? allPetSearchItems.filter(({ pet, owner }) => {
					const haystack = [
						pet.petName,
						pet.petCode,
						pet.speciesName,
						pet.breedName,
						owner.displayName,
						owner.ownerCode,
						owner.phoneNumber,
					]
						.join(" ")
						.toLowerCase();
					return haystack.includes(normalizedQuery);
				})
			: allPetSearchItems;

		const filteredOwners = normalizedQuery
			? allOwnerSearchItems.filter(({ owner, petNamesPreview }) => {
					const haystack = [
						owner.displayName,
						owner.ownerCode,
						owner.phoneNumber,
						owner.taxId ?? "",
						petNamesPreview,
					]
						.join(" ")
						.toLowerCase();
					return haystack.includes(normalizedQuery);
				})
			: allOwnerSearchItems;

		const groups: WalkInLookupGroup[] = [];

		if (filteredPets.length > 0) {
			groups.push({
				value: "pets",
				label: `สัตว์เลี้ยงในทะเบียน (${filteredPets.length})`,
				items: filteredPets.map((petResult) => ({
					kind: "PET",
					key: `pet-${petResult.pet.petId}`,
					label: `${petResult.pet.petName} (${petResult.owner.displayName})`,
					petResult,
				})),
			});
		}

		if (filteredOwners.length > 0) {
			groups.push({
				value: "owners",
				label: "เพิ่มสัตว์เลี้ยงตัวใหม่ให้เจ้าของเดิม",
				items: filteredOwners.map((ownerResult) => ({
					kind: "ADD_PET_FOR_OWNER",
					key: `owner-${ownerResult.owner.ownerId}`,
					label: `เพิ่มสัตว์ใหม่ให้ ${ownerResult.owner.displayName}`,
					ownerResult,
				})),
			});
		}

		return groups;
	}, [allOwnerSearchItems, allPetSearchItems, normalizedQuery]);

	const handleComboboxInputChange = useCallback(
		(nextValue: string, details: { reason?: string }) => {
			if (details.reason === "item-press") {
				setSearchQuery("");
				return;
			}
			setSearchQuery(nextValue);
		},
		[setSearchQuery],
	);

	const handleComboboxSelect = useCallback(
		(option: WalkInLookupOption | null) => {
			if (!option) return;
			if (option.kind === "PET") {
				if (option.petResult.isDisabledInCombobox) return;
				selectExistingPet(option.petResult.pet.petId);
				return;
			}
			openAddPetModal(option.ownerResult.owner.ownerId);
		},
		[openAddPetModal, selectExistingPet],
	);

	const getLookupOptionLabel = useCallback(
		(option: WalkInLookupOption) => option.label,
		[],
	);

	const isLookupOptionEqual = useCallback(
		(itemValue: WalkInLookupOption, value: WalkInLookupOption) =>
			itemValue.key === value.key,
		[],
	);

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
		openAddPetModal(selectedPetSummary.ownerId);
	}, [openAddPetModal, selectedPetSummary]);

	return {
		searchQuery,
		lookupGroups,
		totalRegistryPetCount: allPetSearchItems.length,
		selectedPetId,
		selectedPetSummary,
		selectedPetSafetyNotice,
		selectedPetAppointment,
		selectedPetActiveQueue,
		selectedPetUnavailableLabel,
		overrideAppointmentGuard,
		selectedPetError: queueErrors.selectedPet,
		handleComboboxInputChange,
		handleComboboxSelect,
		getLookupOptionLabel,
		isLookupOptionEqual,
		handleOpenNewClientModal: openNewClientModal,
		handleClearSelectedPet: clearSelectedPet,
		handleAddPetForSelectedOwner,
		handleCheckInAppointment: checkInTodayAppointment,
		handleUnlockAppointmentWalkIn: unlockAppointmentWalkIn,
		handleOpenExistingQueue: openExistingQueue,
	};
}
