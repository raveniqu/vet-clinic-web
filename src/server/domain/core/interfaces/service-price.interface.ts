import type {
	ServicePriceLifecycleStatusDto,
	ServicePriceStatusDto,
} from "#/shared/schemas/core/core-enums.schema";
import type { ServicePrice } from "../entities/service-price.entity";

export interface ListServicePricesFilter {
	readonly serviceCatalogId?: number;
	readonly status?: ServicePriceStatusDto;
}

export interface CreateServicePriceCommand {
	readonly price: ServicePrice;
	readonly autoCloseActiveOverlap: boolean;
}

export interface TransitionServicePriceStatusCommand {
	readonly servicePriceId: number;
	readonly status: ServicePriceLifecycleStatusDto;
	readonly autoCloseActiveOverlap: boolean;
}

export interface IServicePriceRepository {
	findAll(filter?: ListServicePricesFilter): Promise<ServicePrice[]>;
	create(command: CreateServicePriceCommand): Promise<ServicePrice>;
	updateDraft(price: ServicePrice): Promise<void>;
	transitionStatus(command: TransitionServicePriceStatusCommand): Promise<void>;
}
