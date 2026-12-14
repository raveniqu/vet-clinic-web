import { Owner } from "#/server/domain/owners/entities/owner.entity";
import type { IOwnerRepository } from "#/server/domain/owners/interfaces/owner.interface";
import type { UpdateOwnerInput } from "#/shared/schemas/owners/owner-inputs.schema";
import { OwnerMapper } from "../mappers/owner.mapper";

export interface UpdateOwnerUseCaseInput {
	readonly payload: UpdateOwnerInput;
}

export class UpdateOwnerUseCase {
	constructor(private readonly ownerRepository: IOwnerRepository) {}

	async execute(input: UpdateOwnerUseCaseInput): Promise<void> {
		const { ownerId, payload } = input.payload;
		const owner = Owner.prepareForUpdate(
			ownerId,
			OwnerMapper.toUpdateProfileParams(payload),
		);
		await this.ownerRepository.update(owner);
	}
}
