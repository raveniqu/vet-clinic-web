import { useCallback, useMemo, useRef } from "react";
import { useAppointmentClientRegistrationContext } from "#/client/features/appointments/contexts/appointment/appointment-client-registration.context";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { getPetStatusBookingMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { mapRegistryPetToAppointmentPatient } from "#/client/features/appointments/helpers/appointment/appointment-patient-mapper.helper";
import {
	mapOwnerListItemToSnapshot,
	mapOwnerListItemToSummary,
} from "#/client/features/pets/models/pet-form.model";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import {
	useFormFieldError,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import type {
	PetOwnerComboboxOwnerItem,
	PetOwnerComboboxPetItem,
} from "#/client/shared/hooks/use-pet-owner-combobox";
import { usePetOwnerCombobox } from "#/client/shared/hooks/use-pet-owner-combobox";

export function useAppointmentNewFieldOwner() {
	const { open } = useAppointmentNewSheetContext();
	const { form, setMultipleFields, clearFieldError } =
		useAppointmentNewBookingContext();
	const {
		owners,
		pets,
		ownersById,
		petsById,
		searchQuery,
		setSearchQuery,
		isLoading,
		isError,
		fetchPetDetailOrNull,
		refetchDirectory,
		openCreateOwnerDialog,
		openCreatePetDialog,
	} = useAppointmentClientRegistrationContext();

	const { petId, selectedPatient } = useFormValues(form, [
		"petId",
		"selectedPatient",
	] as const);
	const petFieldError = useFormFieldError(form, "petId") ?? null;

	const selectedPetIdRef = useRef<number | null>(null);
	selectedPetIdRef.current = petId;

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

			const statusMeta = getPetStatusBookingMeta(pet.status);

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
				badgeLabel: !statusMeta.canBook ? statusMeta.label : null,
				badgeTone: !statusMeta.canBook
					? statusMeta.tone === "negative"
						? "negative"
						: "ghost"
					: null,
				availabilityOrder: statusMeta.canBook ? 0 : 1,
			};
		});
	}, [ownersById, pets]);

	const comboboxOwners = useMemo<readonly PetOwnerComboboxOwnerItem[]>(() => {
		const petsByOwner = new Map<number, typeof pets>();
		for (const pet of pets) {
			const existing = petsByOwner.get(pet.owner.ownerId) ?? [];
			petsByOwner.set(pet.owner.ownerId, [...existing, pet]);
		}

		return owners.map((owner) => {
			const ownerPets = petsByOwner.get(owner.ownerId) ?? [];
			return {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				displayName: getOwnerDisplayName(owner),
				phoneNumber: owner.phoneNumber,
				taxId: owner.taxId,
				petCount: ownerPets.length,
				petNamesPreview: ownerPets.map((item) => item.petName).join(", "),
			};
		});
	}, [owners, pets]);

	const handleSelectPetFromCombobox = useCallback(
		(petItem: PetOwnerComboboxPetItem) => {
			const listPet = petsById.get(petItem.petId);
			if (!listPet) return;
			const owner = ownersById.get(listPet.owner.ownerId) ?? null;

			clearFieldError("petId");
			const basePatient = mapRegistryPetToAppointmentPatient(
				listPet,
				null,
				owner,
			);
			setMultipleFields({
				ownerId: basePatient.ownerId,
				petId: basePatient.petId,
				selectedPatient: basePatient,
			});
			setSearchQuery("");

			void fetchPetDetailOrNull(listPet.petId).then((detail) => {
				if (!detail) return;
				if (selectedPetIdRef.current !== listPet.petId) return;
				const hydratedPatient = mapRegistryPetToAppointmentPatient(
					listPet,
					detail,
					owner,
				);
				form.setFieldValue("selectedPatient", hydratedPatient);
			});
		},
		[
			clearFieldError,
			fetchPetDetailOrNull,
			form,
			ownersById,
			petsById,
			setMultipleFields,
			setSearchQuery,
		],
	);

	const handleAddPetForOwner = useCallback(
		(ownerId: number) => {
			const owner = ownersById.get(ownerId);
			openCreatePetDialog(
				owner
					? {
							initialOwnerSummary: mapOwnerListItemToSummary(owner),
							initialOwnerDetail: mapOwnerListItemToSnapshot(owner),
							lockOwner: true,
						}
					: undefined,
			);
		},
		[openCreatePetDialog, ownersById],
	);

	const handleOpenNewPetDialog = useCallback(() => {
		const owner = selectedPatient
			? ownersById.get(selectedPatient.ownerId)
			: undefined;
		openCreatePetDialog(
			owner
				? {
						initialOwnerSummary: mapOwnerListItemToSummary(owner),
						initialOwnerDetail: mapOwnerListItemToSnapshot(owner),
						lockOwner: false,
					}
				: undefined,
		);
	}, [openCreatePetDialog, ownersById, selectedPatient]);

	const clearSelectedPet = useCallback(() => {
		clearFieldError("petId");
		setMultipleFields({
			ownerId: null,
			petId: null,
			selectedPatient: null,
		});
		setSearchQuery("");
	}, [clearFieldError, setMultipleFields, setSearchQuery]);

	const comboboxController = usePetOwnerCombobox({
		pets: comboboxPets,
		owners: comboboxOwners,
		searchQuery,
		onSearchQueryChange: setSearchQuery,
		onSelectPet: handleSelectPetFromCombobox,
		onAddPetForOwner: handleAddPetForOwner,
	});

	const selectedPetStatusMeta = selectedPatient
		? getPetStatusBookingMeta(selectedPatient.petStatus)
		: null;

	return {
		hasDraft: open,
		selectedPatient,
		selectedPetStatusMeta,
		isDirectoryLoading: isLoading,
		isDirectoryError: isError,
		refetchDirectory,
		comboboxController,
		clearSelectedPet,
		openCreateOwnerDialog,
		handleOpenNewPetDialog,
		petFieldError,
	};
}
