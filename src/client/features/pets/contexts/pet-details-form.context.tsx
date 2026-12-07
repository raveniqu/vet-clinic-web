import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import type { PetUpdatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import { resolveSpeciesGroupFromCode } from "#/client/features/pets/models/pet-display.model";
import type { PetEditableRecord } from "#/client/features/pets/models/pet-form.model";

export function PetDetailsFormProvider({ children }: { children: ReactNode }) {
	const { pet, ownerDisplayName, applyPetUpdate } = usePetGeneralInfoContext();

	const editablePet = useMemo<PetEditableRecord>(
		() => ({
			petId: pet.petId,
			petCode: pet.petCode,
			ownerId: pet.owner.ownerId,
			petName: pet.petName,
			speciesId: pet.speciesId,
			breedId: pet.breedId,
			sex: pet.sex,
			reproductiveStatus: pet.reproductiveStatus,
			birthDateIsEstimated: pet.isEstimatedDateOfBirth,
			dateOfBirth: pet.dateOfBirth ?? "",
			color: pet.color ?? "",
			weight:
				pet.registrationWeightKg !== null
					? String(pet.registrationWeightKg)
					: "",
			microchipNumber: pet.microchipNumber ?? "",
			temperament: pet.temperament,
			allergies: pet.initialAllergyHistory ?? "",
			medicalNotes: pet.initialMedicalHistory ?? "",
			speciesOption: {
				id: pet.speciesId,
				speciesCode: pet.speciesCode,
			},
			breedOption:
				pet.breedId !== null && pet.breedCode
					? {
							id: pet.breedId,
							speciesId: pet.speciesId,
							breedCode: pet.breedCode,
						}
					: undefined,
			ownerSummary: {
				ownerId: pet.owner.ownerId,
				ownerCode: pet.owner.ownerCode,
				displayName: ownerDisplayName,
				phoneNumber: pet.owner.phoneNumber,
			},
			ownerDetail: pet.owner,
		}),
		[ownerDisplayName, pet],
	);

	const handlePetUpdated = useCallback(
		({
			values,
			selectedOwnerDetail,
			resolvedSpecies,
			resolvedBreed,
		}: PetUpdatedPayload) => {
			const nextSpeciesId = resolvedSpecies?.id ?? pet.speciesId;
			const nextSpeciesCode = resolvedSpecies?.speciesCode ?? pet.speciesCode;
			const nextSpeciesGroup = resolveSpeciesGroupFromCode(nextSpeciesCode);

			const nextBreedId =
				values.breedId !== null ? (resolvedBreed?.id ?? values.breedId) : null;
			const nextBreedCode =
				values.breedId !== null ? (resolvedBreed?.breedCode ?? null) : null;

			const cleanColor = values.color.trim();
			const cleanMicrochip = values.microchipNumber.trim();

			applyPetUpdate({
				petName: values.petName.trim(),
				speciesId: nextSpeciesId,
				speciesCode: nextSpeciesCode,
				speciesGroup: nextSpeciesGroup,
				breedId: nextBreedId,
				breedCode: nextBreedCode,
				sex: values.sex,
				reproductiveStatus: values.reproductiveStatus,
				dateOfBirth: values.dateOfBirth.trim() || null,
				isEstimatedDateOfBirth: values.birthDateIsEstimated,
				color: cleanColor || null,
				microchipNumber: cleanMicrochip || null,
				temperament: values.temperament,
				owner: selectedOwnerDetail ?? pet.owner,
			});
		},
		[applyPetUpdate, pet.owner, pet.speciesCode, pet.speciesId],
	);

	return (
		<PetFormProvider editablePet={editablePet} onPetUpdated={handlePetUpdated}>
			{children}
		</PetFormProvider>
	);
}
