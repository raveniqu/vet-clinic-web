import type { ReactNode } from "react";
import { useCallback, useMemo } from "react";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import type { PetUpdatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import type { PetEditableRecord } from "#/client/features/pets/models/pet-form.model";

export function PetDetailsFormProvider({ children }: { children: ReactNode }) {
	const { pet, ownerDisplayName, applyPetUpdate } = usePetGeneralInfoContext();

	const editablePet = useMemo<PetEditableRecord>(
		() => ({
			petId: pet.petId,
			petCode: pet.petCode,
			ownerId: pet.owner.ownerId,
			petName: pet.petName,
			speciesId: pet.species.speciesId,
			breedId: pet.breed.breedId,
			customBreedName: pet.breed.isCustom ? pet.breed.breedName : "",
			sex: pet.sex,
			reproductiveStatus: pet.reproductiveStatus,
			birthDateIsEstimated: pet.birthDateIsEstimated,
			dateOfBirth: pet.dateOfBirth ?? "",
			color: pet.color ?? "",
			weight: pet.initialWeightKg !== null ? String(pet.initialWeightKg) : "",
			microchipNumber: pet.microchipNumber ?? "",
			temperament: pet.temperament,
			allergies: "",
			medicalNotes: "",
			speciesOption: {
				id: pet.species.speciesId,
				code: pet.species.code,
				name: pet.species.name,
				nameTh: pet.species.nameTh,
				group: pet.species.group,
				isCustom: pet.species.isCustom,
			},
			breedOption:
				pet.breed.breedId !== null
					? {
							id: pet.breed.breedId,
							speciesId: pet.species.speciesId,
							breedName: pet.breed.breedName,
							isCustom: pet.breed.isCustom,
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
			const nextSpecies = resolvedSpecies
				? {
						speciesId: resolvedSpecies.id,
						code: resolvedSpecies.code,
						name: resolvedSpecies.name,
						nameTh: resolvedSpecies.nameTh,
						group: resolvedSpecies.group,
						isCustom: resolvedSpecies.isCustom,
					}
				: pet.species;

			const trimmedCustomBreed = values.customBreedName.trim();
			const nextBreed = resolvedBreed
				? {
						breedId: resolvedBreed.id,
						breedName: resolvedBreed.breedName,
						isCustom: Boolean(resolvedBreed.isCustom),
					}
				: trimmedCustomBreed
					? {
							breedId: values.breedId,
							breedName: trimmedCustomBreed,
							isCustom: true,
						}
					: {
							breedId: null,
							breedName: "ไม่ระบุ",
							isCustom: false,
						};

			const cleanColor = values.color.trim();
			const cleanMicrochip = values.microchipNumber.trim();

			applyPetUpdate({
				petName: values.petName.trim(),
				species: nextSpecies,
				breed: nextBreed,
				sex: values.sex,
				reproductiveStatus: values.reproductiveStatus,
				dateOfBirth: values.dateOfBirth.trim() || null,
				birthDateIsEstimated: values.birthDateIsEstimated,
				color: cleanColor || null,
				microchipNumber: cleanMicrochip || null,
				temperament: values.temperament,
				owner: selectedOwnerDetail ?? pet.owner,
			});
		},
		[applyPetUpdate, pet.owner, pet.species],
	);

	return (
		<PetFormProvider editablePet={editablePet} onPetUpdated={handlePetUpdated}>
			{children}
		</PetFormProvider>
	);
}
