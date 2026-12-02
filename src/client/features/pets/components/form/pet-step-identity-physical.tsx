import { PetBiologicalField } from "./pet-biological-field";
import { PetPrimaryInfoField } from "./pet-primary-info-field";
import { PetSpeciesBreedField } from "./pet-species-breed-field";
import { PetWeightAgeField } from "./pet-weight-age-field";

export function PetStepIdentityPhysical() {
	return (
		<div className="flex flex-col gap-6">
			<PetPrimaryInfoField />
			<PetSpeciesBreedField />
			<PetWeightAgeField />
			<PetBiologicalField />
		</div>
	);
}
