import { ClinicProfile } from "#/server/domain/core/entities/clinic-profile.entity";
import type { IClinicProfileRepository } from "#/server/domain/core/interfaces/clinic-profile.interface";
import type { ApiClient } from "../http/api-client";
import { assertPositiveIntId } from "../http/post-create-retry";
import type {
	ClinicProfileApiResponse,
	ClinicProfileApiUpdateRequest,
} from "./clinic-profile-api.schemas";
import {
	clinicProfileApiResponseSchema,
	clinicProfileApiUpdateRequestSchema,
} from "./clinic-profile-api.schemas";

export class ApiClinicProfileRepository implements IClinicProfileRepository {
	constructor(private readonly apiClient: ApiClient) {}

	async findSingleton(): Promise<ClinicProfile | null> {
		const wire = await this.apiClient.getOptionalJson(
			"/api/v1/clinic-settings/profile",
			clinicProfileApiResponseSchema,
		);

		if (!wire) {
			return null;
		}

		return this.toEntity(wire);
	}

	async update(profile: ClinicProfile): Promise<void> {
		assertPositiveIntId(profile.id, "clinicProfileId");
		const requestBody = this.toUpdateRequest(profile);
		await this.apiClient.putNoContent(
			`/api/v1/clinic-settings/${profile.id}/profile`,
			requestBody,
			{ includeOrigin: true },
		);
	}

	private toUpdateRequest(
		profile: ClinicProfile,
	): ClinicProfileApiUpdateRequest {
		return clinicProfileApiUpdateRequestSchema.parse({
			clinic_name: profile.clinicName,
			license_no: profile.licenseNumber,
			tax_id: profile.taxId,
			is_vat_registered: profile.isVatRegistered,
			vat_rate: profile.defaultVatRate,
			phone_no: profile.phoneNumber,
			line_oa_id: profile.lineOaId,
			address_line: profile.addressLine,
			subdistrict: profile.subdistrict,
			district: profile.district,
			province: profile.province,
			postal_code: profile.postalCode,
		});
	}

	private toEntity(wire: ClinicProfileApiResponse): ClinicProfile {
		return ClinicProfile.reconstitute(wire.id, {
			clinicName: wire.clinic_name,
			licenseNumber: wire.license_no,
			taxId: wire.tax_id,
			isVatRegistered: wire.is_vat_registered,
			defaultVatRate: wire.vat_rate,
			phoneNumber: wire.phone_no,
			lineOaId: wire.line_oa_id,
			addressLine: wire.address_line,
			subdistrict: wire.subdistrict,
			district: wire.district,
			province: wire.province,
			postalCode: wire.postal_code,
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}
}
