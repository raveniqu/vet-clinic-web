import { ClinicBusinessHour } from "#/server/domain/core/entities/clinic-business-hour.entity";
import type { IClinicBusinessHoursRepository } from "#/server/domain/core/interfaces/clinic-business-hour.interface";
import type { ApiClient } from "../http/api-client";
import { assertPositiveIntId } from "../http/post-create-retry";
import type {
	ClinicBusinessHourApiItem,
	UpdateClinicBusinessHoursApiRequest,
} from "./clinic-business-hour-api.schemas";
import {
	getClinicBusinessHoursApiResponseSchema,
	updateClinicBusinessHoursApiRequestSchema,
} from "./clinic-business-hour-api.schemas";

export class ApiClinicBusinessHoursRepository
	implements IClinicBusinessHoursRepository
{
	constructor(private readonly apiClient: ApiClient) {}

	async findAll(): Promise<ClinicBusinessHour[]> {
		const wire = await this.apiClient.getJson(
			"/api/v1/clinic-settings/business-hours",
			getClinicBusinessHoursApiResponseSchema,
		);
		return wire.business_hours.map((item) => this.toEntity(item));
	}

	async updateMany(items: readonly ClinicBusinessHour[]): Promise<void> {
		for (const item of items) {
			assertPositiveIntId(item.id, "businessHourId");
		}
		const requestBody = this.toUpdateRequest(items);
		await this.apiClient.putNoContent(
			"/api/v1/clinic-settings/business-hours",
			requestBody,
			{ includeOrigin: true },
		);
	}

	private toUpdateRequest(
		items: readonly ClinicBusinessHour[],
	): UpdateClinicBusinessHoursApiRequest {
		return updateClinicBusinessHoursApiRequestSchema.parse({
			business_hours: items.map((item) => ({
				id: item.id,
				open_time: item.openTime,
				close_time: item.closeTime,
				is_open: item.isOpen,
			})),
		});
	}

	private toEntity(wire: ClinicBusinessHourApiItem): ClinicBusinessHour {
		return ClinicBusinessHour.reconstitute(wire.id, {
			dayOfWeek: wire.day_of_week,
			openTime: wire.open_time,
			closeTime: wire.close_time,
			isOpen: wire.is_open,
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}
}
