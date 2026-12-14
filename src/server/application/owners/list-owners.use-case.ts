import type { IOwnerRepository } from "#/server/domain/owners/interfaces/owner.interface";
import type { OwnersSearchParams } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerListResponse } from "#/shared/schemas/owners/owner-responses.schema";

export interface ListOwnersUseCaseInput {
	readonly payload: OwnersSearchParams;
}

export class ListOwnersUseCase {
	constructor(private readonly ownerRepository: IOwnerRepository) {}

	async execute(input: ListOwnersUseCaseInput): Promise<OwnerListResponse> {
		return this.ownerRepository.listOwners(input.payload);
	}
}
