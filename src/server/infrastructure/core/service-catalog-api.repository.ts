import { ValidationDomainError } from "#/server/domain/common/errors";
import { ServiceCatalog } from "#/server/domain/core/entities/service-catalog.entity";
import type {
	CreatedServiceCatalogResult,
	IServiceCatalogRepository,
	ListServiceCatalogsFilter,
} from "#/server/domain/core/interfaces/service-catalog.interface";
import type { ApiClient } from "../http/api-client";
import { assertPositiveIntId } from "../http/post-create-retry";
import type { ServiceCatalogApiItem } from "./service-catalog-api.schemas";
import {
	createServiceCatalogApiRequestSchema,
	createServiceCatalogApiResponseSchema,
	getServiceCatalogsApiResponseSchema,
	serviceCatalogApiItemSchema,
	updateServiceCatalogApiRequestSchema,
} from "./service-catalog-api.schemas";
import { reconstituteServicePriceFromWire } from "./service-price-api.repository";

export class ApiServiceCatalogRepository implements IServiceCatalogRepository {
	constructor(private readonly apiClient: ApiClient) {}

	async findAll(filter?: ListServiceCatalogsFilter): Promise<ServiceCatalog[]> {
		const wire = await this.apiClient.getJson(
			"/api/v1/clinic-settings/service-catalogs",
			getServiceCatalogsApiResponseSchema,
			{
				query: {
					category_id: filter?.categoryId,
					status: filter?.status,
				},
			},
		);
		return wire.service_catalogs.map((item) => this.toEntity(item));
	}

	async findById(serviceCatalogId: number): Promise<ServiceCatalog | null> {
		assertPositiveIntId(serviceCatalogId, "serviceCatalogId");
		const wire = await this.apiClient.getOptionalJson(
			`/api/v1/clinic-settings/service-catalogs/${serviceCatalogId}`,
			serviceCatalogApiItemSchema,
		);
		return wire ? this.toEntity(wire) : null;
	}

	async create(catalog: ServiceCatalog): Promise<CreatedServiceCatalogResult> {
		const initialPrice = catalog.initialPrice;
		if (initialPrice === null) {
			throw new ValidationDomainError(
				"ต้องระบุราคาตั้งต้น (initialPrice) เมื่อสร้างรายการบริการใหม่",
			);
		}
		const requestBody = createServiceCatalogApiRequestSchema.parse({
			service_name: catalog.serviceName,
			service_category_id: catalog.serviceCategoryId,
			description: catalog.description,
			service_duration_minutes: catalog.defaultDurationMinutes,
			pre_buffer_minutes: catalog.preBufferMinutes,
			post_buffer_minutes: catalog.postBufferMinutes,
			requires_appointment: catalog.requiresAppointment,
			requires_veterinarian: catalog.requiresVeterinarian,
			is_taxable: catalog.isTaxable,
			status: catalog.status,
			initial_price: {
				unit_price: initialPrice.unitPrice,
				price_reason: initialPrice.priceReason,
				effective_from: initialPrice.effectiveFrom.toISOString(),
				effective_to: initialPrice.effectiveTo
					? initialPrice.effectiveTo.toISOString()
					: null,
				status: initialPrice.status,
			},
		});
		const wire = await this.apiClient.postJson(
			"/api/v1/clinic-settings/service-catalogs",
			requestBody,
			createServiceCatalogApiResponseSchema,
			{ includeOrigin: true },
		);
		return {
			catalog: this.toEntity(wire),
			initialPrice: reconstituteServicePriceFromWire(wire.initial_price),
		};
	}

	async update(catalog: ServiceCatalog): Promise<void> {
		assertPositiveIntId(catalog.id, "serviceCatalogId");
		const requestBody = updateServiceCatalogApiRequestSchema.parse({
			service_name: catalog.serviceName,
			service_category_id: catalog.serviceCategoryId,
			description: catalog.description,
			service_duration_minutes: catalog.defaultDurationMinutes,
			pre_buffer_minutes: catalog.preBufferMinutes,
			post_buffer_minutes: catalog.postBufferMinutes,
			requires_appointment: catalog.requiresAppointment,
			requires_veterinarian: catalog.requiresVeterinarian,
			is_taxable: catalog.isTaxable,
			status: catalog.status,
		});
		await this.apiClient.putNoContent(
			`/api/v1/clinic-settings/service-catalogs/${catalog.id}`,
			requestBody,
			{ includeOrigin: true },
		);
	}

	private toEntity(wire: ServiceCatalogApiItem): ServiceCatalog {
		return ServiceCatalog.reconstitute(wire.id, {
			serviceName: wire.service_name,
			serviceCategoryId: wire.service_category_id,
			categoryCode: wire.category_code,
			description: wire.description,
			defaultDurationMinutes: wire.service_duration_minutes,
			preBufferMinutes: wire.pre_buffer_minutes,
			postBufferMinutes: wire.post_buffer_minutes,
			requiresAppointment: wire.requires_appointment,
			requiresVeterinarian: wire.requires_veterinarian,
			isTaxable: wire.is_taxable,
			status: wire.status,
			createdAt: new Date(wire.created_at),
			updatedAt: new Date(wire.updated_at),
		});
	}
}
