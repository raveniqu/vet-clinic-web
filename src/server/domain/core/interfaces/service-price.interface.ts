import type { ServicePriceLifecycleStatusDto } from "#/shared/schemas/core/core-enums.schema";
import type { ServicePrice } from "../entities/service-price.entity";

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
	findAll(): Promise<ServicePrice[]>;
	create(command: CreateServicePriceCommand): Promise<number>;
	updateDraft(price: ServicePrice): Promise<void>;
	transitionStatus(command: TransitionServicePriceStatusCommand): Promise<void>;
}
