import { ServicePrice } from "#/server/domain/core/entities/service-price.entity";
import type {
	CreateServicePriceCommand,
	IServicePriceRepository,
	ListServicePricesFilter,
	TransitionServicePriceStatusCommand,
} from "#/server/domain/core/interfaces/service-price.interface";
import type { ApiClient } from "../http/api-client";
import { assertPositiveIntId } from "../http/post-create-retry";
import type { ServicePriceApiItem } from "./service-price-api.schemas";
import {
	createServicePriceApiRequestSchema,
	getServicePricesApiResponseSchema,
	servicePriceApiItemSchema,
	updateServicePriceApiRequestSchema,
	updateServicePriceStatusApiRequestSchema,
} from "./service-price-api.schemas";

export function reconstituteServicePriceFromWire(
	wire: ServicePriceApiItem,
): ServicePrice {
	return ServicePrice.reconstitute(wire.id, {
		serviceCatalogId: wire.service_catalog_id,
		unitPrice: wire.unit_price,
		priceReason: wire.price_reason,
		effectiveFrom: new Date(wire.effective_from),
		effectiveTo: wire.effective_to ? new Date(wire.effective_to) : null,
		status: wire.status,
		createdAt: new Date(wire.created_at),
		updatedAt: new Date(wire.updated_at),
	});
}

export class ApiServicePriceRepository implements IServicePriceRepository {
	constructor(private readonly apiClient: ApiClient) {}

	async findAll(filter?: ListServicePricesFilter): Promise<ServicePrice[]> {
		const wire = await this.apiClient.getJson(
			"/api/v1/clinic-settings/service-prices",
			getServicePricesApiResponseSchema,
			{
				query: {
					service_catalog_id: filter?.serviceCatalogId,
					status: filter?.status,
				},
			},
		);
		return wire.service_prices.map((item) =>
			reconstituteServicePriceFromWire(item),
		);
	}

	async create(command: CreateServicePriceCommand): Promise<ServicePrice> {
		const { price } = command;
		const requestBody = createServicePriceApiRequestSchema.parse({
			service_catalog_id: price.serviceCatalogId,
			unit_price: price.unitPrice,
			price_reason: price.priceReason,
			effective_from: price.effectiveFrom.toISOString(),
			effective_to: price.effectiveTo ? price.effectiveTo.toISOString() : null,
			status: price.status,
			auto_close_active_overlap: command.autoCloseActiveOverlap,
		});
		const wire = await this.apiClient.postJson(
			"/api/v1/clinic-settings/service-prices",
			requestBody,
			servicePriceApiItemSchema,
			{ includeOrigin: true },
		);
		return reconstituteServicePriceFromWire(wire);
	}

	async updateDraft(price: ServicePrice): Promise<void> {
		assertPositiveIntId(price.id, "servicePriceId");
		const requestBody = updateServicePriceApiRequestSchema.parse({
			unit_price: price.unitPrice,
			price_reason: price.priceReason,
			effective_from: price.effectiveFrom.toISOString(),
			effective_to: price.effectiveTo ? price.effectiveTo.toISOString() : null,
		});
		await this.apiClient.putNoContent(
			`/api/v1/clinic-settings/service-prices/${price.id}`,
			requestBody,
			{ includeOrigin: true },
		);
	}

	async transitionStatus(
		command: TransitionServicePriceStatusCommand,
	): Promise<void> {
		assertPositiveIntId(command.servicePriceId, "servicePriceId");
		const requestBody = updateServicePriceStatusApiRequestSchema.parse(
			command.status === "ACTIVE"
				? {
						status: command.status,
						auto_close_active_overlap: command.autoCloseActiveOverlap,
					}
				: { status: command.status },
		);
		await this.apiClient.patchNoContent(
			`/api/v1/clinic-settings/service-prices/${command.servicePriceId}`,
			requestBody,
			{ includeOrigin: true },
		);
	}
}
