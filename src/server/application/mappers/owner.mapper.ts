import { ValidationDomainError } from "#/server/domain/common/errors";
import { CalendarDate } from "#/server/domain/common/value-objects/calendar-date.vo";
import type {
	CreateOwnerParams,
	Owner,
	OwnerWriteAddresses,
	OwnerWriteClassification,
	UpdateOwnerProfileParams,
} from "#/server/domain/owners/entities/owner.entity";
import { OwnerAddress } from "#/server/domain/owners/value-objects/owner-address.vo";
import { OwnerConsents } from "#/server/domain/owners/value-objects/owner-consents.vo";
import { TaxId } from "#/server/domain/owners/value-objects/tax-id.vo";
import type {
	OwnerAddressInputDto,
	OwnerWritePayload,
} from "#/shared/schemas/owners/owner-inputs.schema";
import type {
	OwnerAddressDto,
	OwnerDetailsResponse,
} from "#/shared/schemas/owners/owner-responses.schema";

function mapAddressToDto(address: OwnerAddress | null): OwnerAddressDto | null {
	if (!address) {
		return null;
	}
	return address.toPlainObject();
}

function mapInputAddressToVo(input: OwnerAddressInputDto): OwnerAddress {
	return OwnerAddress.create({
		addressId: null,
		isDefault: input.isDefault,
		addressLine: input.addressLine,
		subdistrict: input.subdistrict,
		district: input.district,
		province: input.province,
		postalCode: input.postalCode,
	});
}

function mapWriteAddresses(
	addresses: OwnerWritePayload["addresses"],
): OwnerWriteAddresses {
	return {
		residential: addresses.residential
			? mapInputAddressToVo(addresses.residential)
			: null,
		billing: addresses.billing ? mapInputAddressToVo(addresses.billing) : null,
	};
}

function mapWriteClassification(
	payload: OwnerWritePayload,
): OwnerWriteClassification {
	if (payload.ownerType === "INDIVIDUAL") {
		return {
			ownerType: "INDIVIDUAL",
			prefix: payload.prefix,
			lastName: payload.lastName,
			dateOfBirth: payload.dateOfBirth
				? CalendarDate.createPastOrToday(payload.dateOfBirth)
				: null,
			gender: payload.gender,
		};
	}

	return {
		ownerType: "JURISTIC",
		prefix: payload.prefix,
		lastName: null,
		dateOfBirth: null,
		gender: null,
	};
}

function mapToWriteParams(payload: OwnerWritePayload): CreateOwnerParams {
	return {
		classification: mapWriteClassification(payload),
		firstName: payload.firstName,
		taxId: payload.taxId ? TaxId.create(payload.taxId) : null,
		phoneNumber: payload.phoneNumber,
		lineId: payload.lineId,
		email: payload.email,
		acquisitionChannel: payload.acquisitionChannel,
		addresses: mapWriteAddresses(payload.addresses),
		consents: OwnerConsents.create({
			privacyPolicy: payload.consents.privacyPolicy,
			appointment: payload.consents.appointment,
		}),
	};
}

export class OwnerMapper {
	static toCreateParams(payload: OwnerWritePayload): CreateOwnerParams {
		return mapToWriteParams(payload);
	}

	static toUpdateProfileParams(
		payload: OwnerWritePayload,
	): UpdateOwnerProfileParams {
		return mapToWriteParams(payload);
	}

	static toDto(owner: Owner): OwnerDetailsResponse {
		if (!owner.ownerCode) {
			throw new ValidationDomainError(
				"Cannot serialize an unpersisted owner without an ownerCode.",
			);
		}

		const commonBase = {
			ownerId: owner.id,
			ownerCode: owner.ownerCode.value,
			firstName: owner.firstName,
			phoneNumber: owner.phoneNumber,
			lineId: owner.lineId,
			email: owner.email,
			acquisitionChannel: owner.acquisitionChannel,
			consents: owner.consents.toPlainObject(),
			createdAt: owner.createdAt.toISOString(),
			updatedAt: owner.updatedAt.toISOString(),
		};

		const classification = owner.classification;
		if (classification.ownerType === "INDIVIDUAL") {
			return {
				...commonBase,
				ownerType: "INDIVIDUAL",
				prefix: classification.prefix,
				lastName: classification.lastName,
				taxId: owner.taxId?.value ?? null,
				dateOfBirth: classification.dateOfBirth?.isoDate ?? null,
				gender: classification.gender,
				addresses: {
					residential: mapAddressToDto(owner.residentialAddress),
					billing: mapAddressToDto(owner.billingAddress),
				},
			};
		}

		if (!owner.taxId) {
			throw new ValidationDomainError("Juristic owner requires taxId.");
		}

		return {
			...commonBase,
			ownerType: "JURISTIC",
			prefix: classification.prefix,
			lastName: null,
			taxId: owner.taxId.value,
			dateOfBirth: null,
			gender: null,
			addresses: {
				residential: mapAddressToDto(owner.residentialAddress),
				billing: mapAddressToDto(owner.billingAddress),
			},
		};
	}
}
