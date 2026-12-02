import "@tanstack/react-start/server-only";
import { DeleteOwnerUseCase } from "#/server/application/owners/delete-owner.use-case";
import { GetOwnerByIdUseCase } from "#/server/application/owners/get-owner-by-id.use-case";
import { ListOwnersUseCase } from "#/server/application/owners/list-owners.use-case";
import { RegisterOwnerUseCase } from "#/server/application/owners/register-owner.use-case";
import { UpdateOwnerUseCase } from "#/server/application/owners/update-owner.use-case";
import { ownerRepository } from "./repositories";

export const listOwnersUseCase = new ListOwnersUseCase(ownerRepository);
export const getOwnerByIdUseCase = new GetOwnerByIdUseCase(ownerRepository);
export const registerOwnerUseCase = new RegisterOwnerUseCase(ownerRepository);
export const updateOwnerUseCase = new UpdateOwnerUseCase(ownerRepository);
export const deleteOwnerUseCase = new DeleteOwnerUseCase(ownerRepository);
