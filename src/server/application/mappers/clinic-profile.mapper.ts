import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	ClinicProfile,
	UpdateClinicProfileParams,
} from "#/server/domain/core/entities/clinic-profile.entity";
import type { UpdateClinicProfileInput } from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicProfileDto } from "#/shared/schemas/core/core-responses.schema";

export class ClinicProfileMapper {
	static toUpdateParams(
		payload: UpdateClinicProfileInput,
	): UpdateClinicProfileParams {
		return {
			clinicName: payload.clinicName,
			licenseNumber: payload.licenseNumber,
			taxId: payload.taxId,
			isVatRegistered: payload.isVatRegistered,
			defaultVatRate: payload.defaultVatRate,
			phoneNumber: payload.phoneNumber,
			lineOaId: payload.lineOaId,
			addressLine: payload.addressLine,
			subdistrict: payload.subdistrict,
			district: payload.district,
			province: payload.province,
			postalCode: payload.postalCode,
		};
	}

	static toDto(profile: ClinicProfile): ClinicProfileDto {
		if (profile.defaultVatRate === null) {
			throw new ValidationDomainError(
				"Cannot serialize a clinic profile without a defaultVatRate.",
			);
		}

		return {
			clinicProfileId: profile.id,
			clinicName: profile.clinicName,
			licenseNumber: profile.licenseNumber,
			taxId: profile.taxId,
			isVatRegistered: profile.isVatRegistered,
			defaultVatRate: profile.defaultVatRate,
			phoneNumber: profile.phoneNumber,
			lineOaId: profile.lineOaId,
			addressLine: profile.addressLine,
			subdistrict: profile.subdistrict,
			district: profile.district,
			province: profile.province,
			postalCode: profile.postalCode,
			createdAt: profile.createdAt.toISOString(),
			updatedAt: profile.updatedAt.toISOString(),
		};
	}
}
