import type { OwnersSearchParams } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerListResponse } from "#/shared/schemas/owners/owner-responses.schema";
import type { Owner } from "../entities/owner.entity";

export interface IOwnerRepository {
	listOwners(query: OwnersSearchParams): Promise<OwnerListResponse>;
	findById(ownerId: number): Promise<Owner | null>;
	create(owner: Owner): Promise<Owner>;
	update(owner: Owner): Promise<void>;
	deleteById(ownerId: number): Promise<void>;
}
