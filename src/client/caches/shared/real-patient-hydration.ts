import { formatPetAge } from "#/client/shared/helpers/formatters";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import { listOwnersFn } from "#/server-functions/owners/list-owners.fn";
import { listPetsFn } from "#/server-functions/pets/list-pets.fn";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetDemographicsDto,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";

export interface HydratedRealOwner {
	readonly ownerId: number;
	readonly ownerCode: string;
	readonly ownerName: string;
	readonly ownerPhone: string;
	readonly ownerLineId: string | null;
	readonly ownerEmail: string | null;
	readonly ownerAppointmentConsent: boolean;
	readonly ownerIsJuristic: boolean;
}

export interface HydratedRealPatient extends HydratedRealOwner {
	readonly petId: number;
	readonly petCode: string;
	readonly petName: string;
	readonly speciesName: string;
	readonly speciesGroup: CoreSpeciesGroupDto;
	readonly breedName: string;
	readonly petStatus: PetStatusDto;
	readonly petAgeLabel: string;
	readonly petDemographics: PetDemographicsDto;
}

export interface RealPatientHydrationMap {
	readonly bySourcePetId: ReadonlyMap<number, HydratedRealPatient>;
	readonly bySourceOwnerId: ReadonlyMap<number, HydratedRealOwner>;
}

/**
 * Deterministic slot assignment order so active Queue / Today Appointments
 * always receive real DB pets first when the database has fewer active pets
 * than mock records.
 */
const SOURCE_PET_SLOTS_IN_PRIORITY_ORDER: readonly {
	readonly sourcePetId: number;
	readonly sourceOwnerId: number;
}[] = [
	// Priority 1: Today's Queue (Q-001..Q-005) & Today's Appointments (101..104)
	{ sourcePetId: 9101, sourceOwnerId: 9001 },
	{ sourcePetId: 9102, sourceOwnerId: 9002 },
	{ sourcePetId: 9103, sourceOwnerId: 9003 },
	{ sourcePetId: 9104, sourceOwnerId: 9004 },
	{ sourcePetId: 9105, sourceOwnerId: 9005 },
	{ sourcePetId: 9106, sourceOwnerId: 9006 },
	{ sourcePetId: 9107, sourceOwnerId: 9007 },
	{ sourcePetId: 9108, sourceOwnerId: 9008 },
	// Priority 2: Other Appointment Slots
	{ sourcePetId: 201, sourceOwnerId: 101 },
	{ sourcePetId: 203, sourceOwnerId: 103 },
	{ sourcePetId: 207, sourceOwnerId: 106 },
	{ sourcePetId: 208, sourceOwnerId: 107 },
	{ sourcePetId: 211, sourceOwnerId: 108 },
	{ sourcePetId: 212, sourceOwnerId: 108 },
	// Priority 3: Encounters (Direct Emergency & Historical)
	{ sourcePetId: 9141, sourceOwnerId: 9041 },
	{ sourcePetId: 9150, sourceOwnerId: 9050 },
	{ sourcePetId: 9151, sourceOwnerId: 9051 },
	{ sourcePetId: 9152, sourceOwnerId: 9052 },
	{ sourcePetId: 9153, sourceOwnerId: 9053 },
	{ sourcePetId: 9154, sourceOwnerId: 9054 },
	{ sourcePetId: 9155, sourceOwnerId: 9055 },
	{ sourcePetId: 9156, sourceOwnerId: 9056 },
	{ sourcePetId: 9157, sourceOwnerId: 9057 },
	{ sourcePetId: 9158, sourceOwnerId: 9058 },
	{ sourcePetId: 9159, sourceOwnerId: 9059 },
	{ sourcePetId: 9160, sourceOwnerId: 9060 },
	{ sourcePetId: 9161, sourceOwnerId: 9061 },
	{ sourcePetId: 9162, sourceOwnerId: 9062 },
	{ sourcePetId: 9163, sourceOwnerId: 9063 },
	{ sourcePetId: 9164, sourceOwnerId: 9064 },
	{ sourcePetId: 9165, sourceOwnerId: 9065 },
	{ sourcePetId: 9166, sourceOwnerId: 9066 },
];

type HydrationListener = (hydration: RealPatientHydrationMap) => void;

const hydrationListeners = new Set<HydrationListener>();
let activeHydration: RealPatientHydrationMap | null = null;
let hydrationInFlight: Promise<void> | null = null;
let hydrationAttempted = false;

export function registerPatientHydrationListener(
	listener: HydrationListener,
): () => void {
	hydrationListeners.add(listener);
	if (activeHydration) {
		listener(activeHydration);
	}
	return () => {
		hydrationListeners.delete(listener);
	};
}

export function getActivePatientHydration(): RealPatientHydrationMap | null {
	return activeHydration;
}

function buildHydratedPatient(
	pet: PetListItem,
	owner: OwnerListItem | null,
): HydratedRealPatient {
	const ownerIsJuristic =
		owner?.ownerType === "JURISTIC" ||
		pet.owner.prefix === "COMMERCIAL" ||
		pet.owner.prefix === "NON_PROFIT" ||
		pet.owner.prefix === "OTHER";

	const ownerName = owner
		? getOwnerDisplayName(owner)
		: getOwnerDisplayName({
				ownerType: ownerIsJuristic ? "JURISTIC" : "INDIVIDUAL",
				prefix: pet.owner.prefix,
				firstName: pet.owner.firstName,
				lastName: pet.owner.lastName,
			});

	const petAgeLabel = formatPetAge(
		pet.dateOfBirth,
		pet.isEstimatedDateOfBirth,
		"ไม่ระบุอายุ",
	);

	return {
		ownerId: pet.owner.ownerId,
		ownerCode: owner?.ownerCode ?? `OWN-${pet.owner.ownerId}`,
		ownerName,
		ownerPhone: owner?.phoneNumber ?? pet.owner.phoneNumber,
		ownerLineId: owner?.lineId ?? null,
		ownerEmail: owner?.email ?? null,
		ownerAppointmentConsent: owner?.consents.appointment ?? true,
		ownerIsJuristic,
		petId: pet.petId,
		petCode: pet.petCode,
		petName: pet.petName,
		speciesName: formatSpeciesDisplayLabel(pet.speciesCode),
		speciesGroup: resolveCoreSpeciesGroupFromCode(pet.speciesCode),
		breedName: pet.breedCode?.trim() || "ไม่ระบุ",
		petStatus: pet.status,
		petAgeLabel,
		petDemographics: {
			sex: "UNKNOWN",
			reproductiveStatus: pet.reproductiveStatus,
			ageLabel: petAgeLabel,
			dateOfBirth: pet.dateOfBirth,
			birthDateIsEstimated: pet.isEstimatedDateOfBirth,
			color: null,
			initialWeightKg: pet.latestWeightKg,
			temperament: "DOCILE",
			microchipNumber: null,
		},
	};
}

function buildHydrationMap(
	pets: readonly PetListItem[],
	owners: readonly OwnerListItem[],
): RealPatientHydrationMap {
	const ownersById = new Map<number, OwnerListItem>();
	for (const owner of owners) {
		ownersById.set(owner.ownerId, owner);
	}

	const activePets = [...pets]
		.filter((pet) => pet.status === "ACTIVE")
		.sort((a, b) => a.petId - b.petId);

	const bySourcePetId = new Map<number, HydratedRealPatient>();
	const bySourceOwnerId = new Map<number, HydratedRealOwner>();

	for (let i = 0; i < SOURCE_PET_SLOTS_IN_PRIORITY_ORDER.length; i += 1) {
		const realPet = activePets[i];
		if (!realPet) break;

		const slot = SOURCE_PET_SLOTS_IN_PRIORITY_ORDER[i];
		const owner = ownersById.get(realPet.owner.ownerId) ?? null;
		const hydrated = buildHydratedPatient(realPet, owner);

		bySourcePetId.set(slot.sourcePetId, hydrated);
		if (!bySourceOwnerId.has(slot.sourceOwnerId)) {
			bySourceOwnerId.set(slot.sourceOwnerId, {
				ownerId: hydrated.ownerId,
				ownerCode: hydrated.ownerCode,
				ownerName: hydrated.ownerName,
				ownerPhone: hydrated.ownerPhone,
				ownerLineId: hydrated.ownerLineId,
				ownerEmail: hydrated.ownerEmail,
				ownerAppointmentConsent: hydrated.ownerAppointmentConsent,
				ownerIsJuristic: hydrated.ownerIsJuristic,
			});
		}
	}

	return {
		bySourcePetId,
		bySourceOwnerId,
	};
}

export async function ensureRealPatientsHydrated(): Promise<void> {
	if (typeof window === "undefined") {
		return;
	}
	if (hydrationAttempted) {
		return;
	}
	if (hydrationInFlight) {
		return hydrationInFlight;
	}

	hydrationInFlight = (async () => {
		try {
			const [petsResponse, ownersResponse] = await Promise.all([
				listPetsFn({
					data: { page: 1, limit: 100, sort: "id:asc" },
				}),
				listOwnersFn({
					data: { page: 1, limit: 100, sort: "created_at:asc" },
				}),
			]);

			const hydration = buildHydrationMap(
				petsResponse.data,
				ownersResponse.data,
			);
			hydrationAttempted = true;

			if (hydration.bySourcePetId.size === 0) {
				return;
			}

			activeHydration = hydration;
			for (const listener of hydrationListeners) {
				listener(hydration);
			}
		} catch (error) {
			// Fallback cleanly to synthetic seed data when backend API is unavailable
			hydrationAttempted = true;
			if (import.meta.env.DEV) {
				console.warn(
					"[real-patient-hydration] Falling back to synthetic seed data:",
					error,
				);
			}
		} finally {
			hydrationInFlight = null;
		}
	})();

	return hydrationInFlight;
}
