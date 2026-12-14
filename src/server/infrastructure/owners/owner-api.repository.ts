import { ValidationDomainError } from "#/server/domain/common/errors";
import { CalendarDate } from "#/server/domain/common/value-objects/calendar-date.vo";
import type { OwnerClassification } from "#/server/domain/owners/entities/owner.entity";
import { Owner } from "#/server/domain/owners/entities/owner.entity";
import type { IOwnerRepository } from "#/server/domain/owners/interfaces/owner.interface";
import { OwnerAddress } from "#/server/domain/owners/value-objects/owner-address.vo";
import { OwnerCode } from "#/server/domain/owners/value-objects/owner-code.vo";
import { OwnerConsents } from "#/server/domain/owners/value-objects/owner-consents.vo";
import { TaxId } from "#/server/domain/owners/value-objects/tax-id.vo";
import type { OwnersSearchParams } from "#/shared/schemas/owners/owner-inputs.schema";
import type {
	OwnerListItem,
	OwnerListResponse,
	OwnerSummaryAddressDto,
} from "#/shared/schemas/owners/owner-responses.schema";
import type { ApiClient } from "../http/api-client";
import {
	assertPositiveIntId,
	DEFAULT_POST_CREATE_RETRY_DELAYS_MS,
	findCreatedResourceWithRetry,
} from "../http/post-create-retry";
import type {
	OwnerApiAddressInput,
	OwnerApiDefaultAddress,
	OwnerApiDetailAddress,
	OwnerApiDetailResponse,
	OwnerApiListItem,
	OwnerApiWriteRequest,
} from "./owner-api.schemas";
import {
	ownerApiCreatedResponseSchema,
	ownerApiDetailResponseSchema,
	ownerApiListResponseSchema,
} from "./owner-api.schemas";

function mapWireAddress(
	wire: OwnerApiDetailAddress | null,
): OwnerAddress | null {
	if (!wire) {
		return null;
	}
	return OwnerAddress.create({
		addressId: wire.id,
		isDefault: wire.is_default,
		addressLine: wire.address_line,
		subdistrict: wire.subdistrict,
		district: wire.district,
		province: wire.province,
		postalCode: wire.postal_code,
	});
}

function mapWireDefaultAddress(
	wire: OwnerApiDefaultAddress | null,
): OwnerSummaryAddressDto | null {
	if (!wire) {
		return null;
	}
	return {
		addressId: wire.id,
		addressLine: wire.address_line,
		subdistrict: wire.subdistrict,
		district: wire.district,
		province: wire.province,
		postalCode: wire.postal_code,
	};
}

function mapWireListItem(wire: OwnerApiListItem): OwnerListItem {
	const base = {
		ownerId: wire.id,
		ownerCode: wire.owner_code,
		firstName: wire.first_name,
		phoneNumber: wire.phone_no,
		lineId: wire.line_id,
		email: wire.email,
		acquisitionChannel: wire.acquisition_channel,
		defaultAddress: mapWireDefaultAddress(wire.address),
		consents: {
			privacyPolicy: wire.consents.privacy_policy,
			appointment: wire.consents.appointment,
		},
		petCount: wire.pet_count,
		createdAt: wire.created_at,
	};

	if (wire.type === "INDIVIDUAL") {
		return {
			...base,
			ownerType: "INDIVIDUAL",
			prefix: wire.prefix,
			lastName: wire.last_name,
			taxId: wire.tax_id,
		};
	}

	return {
		...base,
		ownerType: "JURISTIC",
		prefix: wire.prefix,
		lastName: null,
		taxId: wire.tax_id,
	};
}

function mapWireClassification(
	wire: OwnerApiDetailResponse,
): OwnerClassification {
	if (wire.type === "INDIVIDUAL") {
		return {
			ownerType: "INDIVIDUAL",
			prefix: wire.prefix,
			lastName: wire.last_name,
			dateOfBirth: wire.date_of_birth
				? CalendarDate.create(wire.date_of_birth)
				: null,
			gender: wire.gender,
		};
	}

	return {
		ownerType: "JURISTIC",
		prefix: wire.prefix,
		lastName: null,
		dateOfBirth: null,
		gender: null,
	};
}

function mapDomainAddressToWireInput(
	address: OwnerAddress,
): OwnerApiAddressInput {
	return {
		is_default: address.isDefault,
		address_line: address.addressLine,
		subdistrict: address.subdistrict,
		district: address.district,
		province: address.province,
		postal_code: address.postalCode,
	};
}

export class ApiOwnerRepository implements IOwnerRepository {
	constructor(
		private readonly apiClient: ApiClient,
		private readonly postCreateRetryDelaysMs: readonly number[] = DEFAULT_POST_CREATE_RETRY_DELAYS_MS,
	) {}

	async listOwners(query: OwnersSearchParams): Promise<OwnerListResponse> {
		const wire = await this.apiClient.getJson(
			"/api/v1/owners",
			ownerApiListResponseSchema,
			{
				query: {
					page: query.page,
					limit: query.limit,
					search: query.search,
					type: query.ownerType,
					acquisition_channel: query.acquisitionChannel,
					created_from: query.createdFrom,
					created_to: query.createdTo,
					sort: query.sort,
				},
			},
		);

		return {
			page: wire.page,
			limit: wire.limit,
			totalItems: wire.total_items,
			totalPages: wire.total_pages,
			hasNext: wire.has_next,
			hasPrev: wire.has_prev,
			data: wire.data.map(mapWireListItem),
		};
	}

	async findById(ownerId: number): Promise<Owner | null> {
		assertPositiveIntId(ownerId, "ownerId");

		const wire = await this.apiClient.getOptionalJson(
			`/api/v1/owners/${ownerId}`,
			ownerApiDetailResponseSchema,
		);

		if (!wire) {
			return null;
		}

		return this.toEntity(wire);
	}

	async create(owner: Owner): Promise<Owner> {
		const requestBody = this.toWriteRequest(owner);
		const createdRef = await this.apiClient.postJson(
			"/api/v1/owners",
			requestBody,
			ownerApiCreatedResponseSchema,
		);

		return findCreatedResourceWithRetry({
			id: createdRef.id,
			resourceName: "owner",
			fetchById: (id) => this.findById(id),
			retryDelaysMs: this.postCreateRetryDelaysMs,
		});
	}

	async update(owner: Owner): Promise<void> {
		assertPositiveIntId(owner.id, "ownerId");
		const requestBody = this.toWriteRequest(owner);
		await this.apiClient.putNoContent(
			`/api/v1/owners/${owner.id}`,
			requestBody,
		);
	}

	async deleteById(ownerId: number): Promise<void> {
		assertPositiveIntId(ownerId, "ownerId");
		await this.apiClient.deleteNoContent(`/api/v1/owners/${ownerId}`);
	}

	private toWriteRequest(owner: Owner): OwnerApiWriteRequest {
		if (!owner.residentialAddress) {
			throw new ValidationDomainError(
				"Residential address is required to persist owner.",
			);
		}
		if (!owner.taxId) {
			throw new ValidationDomainError("Tax ID is required to persist owner.");
		}
		if (!owner.consents.privacyPolicy) {
			throw new ValidationDomainError(
				"Privacy policy consent must be true to persist owner.",
			);
		}

		const common = {
			first_name: owner.firstName,
			tax_id: owner.taxId.value,
			phone_no: owner.phoneNumber,
			email: owner.email,
			line_id: owner.lineId,
			acquisition_channel: owner.acquisitionChannel,
			addresses: {
				residential: mapDomainAddressToWireInput(owner.residentialAddress),
				billing: owner.billingAddress
					? mapDomainAddressToWireInput(owner.billingAddress)
					: null,
			},
			consents: {
				privacy_policy: true as const,
				appointment: owner.consents.appointment,
			},
		};

		const classification = owner.classification;
		if (classification.ownerType === "INDIVIDUAL") {
			if (
				!classification.lastName ||
				!classification.dateOfBirth ||
				!classification.gender
			) {
				throw new ValidationDomainError(
					"INDIVIDUAL owner requires lastName, dateOfBirth, and gender.",
				);
			}

			return {
				...common,
				type: "INDIVIDUAL",
				prefix: classification.prefix,
				last_name: classification.lastName,
				date_of_birth: classification.dateOfBirth.isoDate,
				gender: classification.gender,
			};
		}

		return {
			...common,
			type: "JURISTIC",
			prefix: classification.prefix,
		};
	}

	private toEntity(wire: OwnerApiDetailResponse): Owner {
		return Owner.reconstitute(wire.id, {
			ownerCode: OwnerCode.create(wire.owner_code),
			classification: mapWireClassification(wire),
			firstName: wire.first_name,
			taxId: wire.tax_id ? TaxId.create(wire.tax_id) : null,
			phoneNumber: wire.phone_no,
			lineId: wire.line_id,
			email: wire.email,
			acquisitionChannel: wire.acquisition_channel,
			addresses: {
				residential: mapWireAddress(wire.addresses.residential),
				billing: mapWireAddress(wire.addresses.billing),
			},
			consents: OwnerConsents.create({
				privacyPolicy: wire.consents.privacy_policy,
				appointment: wire.consents.appointment,
			}),
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}
}
