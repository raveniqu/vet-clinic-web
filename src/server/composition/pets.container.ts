import "@tanstack/react-start/server-only";
import { CreatePetBreedUseCase } from "#/server/application/pets/create-pet-breed.use-case";
import { CreatePetSpeciesUseCase } from "#/server/application/pets/create-pet-species.use-case";
import { DeletePetUseCase } from "#/server/application/pets/delete-pet.use-case";
import { GetPetByIdUseCase } from "#/server/application/pets/get-pet-by-id.use-case";
import { GetPetsStatisticsUseCase } from "#/server/application/pets/get-pets-statistics.use-case";
import { ListPetBreedsUseCase } from "#/server/application/pets/list-pet-breeds.use-case";
import { ListPetSpeciesUseCase } from "#/server/application/pets/list-pet-species.use-case";
import { ListPetWeightsUseCase } from "#/server/application/pets/list-pet-weights.use-case";
import { ListPetsUseCase } from "#/server/application/pets/list-pets.use-case";
import { RecordPetWeightUseCase } from "#/server/application/pets/record-pet-weight.use-case";
import { RegisterPetUseCase } from "#/server/application/pets/register-pet.use-case";
import { UpdatePetUseCase } from "#/server/application/pets/update-pet.use-case";
import { UpdatePetStatusUseCase } from "#/server/application/pets/update-pet-status.use-case";
import { petRepository } from "./repositories";

export const listPetsUseCase = new ListPetsUseCase(petRepository);
export const getPetsStatisticsUseCase = new GetPetsStatisticsUseCase(
	petRepository,
);
export const getPetByIdUseCase = new GetPetByIdUseCase(petRepository);
export const registerPetUseCase = new RegisterPetUseCase(petRepository);
export const updatePetUseCase = new UpdatePetUseCase(petRepository);
export const updatePetStatusUseCase = new UpdatePetStatusUseCase(petRepository);
export const deletePetUseCase = new DeletePetUseCase(petRepository);
export const listPetSpeciesUseCase = new ListPetSpeciesUseCase(petRepository);
export const createPetSpeciesUseCase = new CreatePetSpeciesUseCase(
	petRepository,
);
export const listPetBreedsUseCase = new ListPetBreedsUseCase(petRepository);
export const createPetBreedUseCase = new CreatePetBreedUseCase(petRepository);
export const listPetWeightsUseCase = new ListPetWeightsUseCase(petRepository);
export const recordPetWeightUseCase = new RecordPetWeightUseCase(petRepository);
