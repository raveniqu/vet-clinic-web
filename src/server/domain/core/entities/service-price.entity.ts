import { normalizeOptionalString } from "#/server/domain/common/domain-guards";
import { Entity } from "#/server/domain/common/entity.base";
import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	ServicePriceEditableStatusDto,
	ServicePriceStatusDto,
} from "#/shared/schemas/core/core-enums.schema";
import {
	hasAtMostTwoDecimals,
	SERVICE_PRICE_MAX_AMOUNT,
	SERVICE_PRICE_REASON_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";

export interface ServicePriceProps {
	readonly serviceCatalogId: number;
	readonly unitPrice: number;
	readonly priceReason: string | null;
	readonly effectiveFrom: Date;
	readonly effectiveTo: Date | null;
	readonly status: ServicePriceStatusDto;
	readonly createdAt: Date | null;
	readonly updatedAt: Date | null;
}

export interface ReconstituteServicePriceProps {
	readonly serviceCatalogId: number;
	readonly unitPrice: number;
	readonly priceReason: string | null;
	readonly effectiveFrom: Date;
	readonly effectiveTo: Date | null;
	readonly status: ServicePriceStatusDto;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

export interface CreateServicePriceParams {
	readonly serviceCatalogId: number;
	readonly unitPrice: number;
	readonly priceReason: string | null;
	readonly effectiveFrom: Date;
	readonly effectiveTo: Date | null;
	readonly status: ServicePriceEditableStatusDto;
}

export interface UpdateDraftServicePriceParams {
	readonly servicePriceId: number;
	readonly unitPrice: number;
	readonly priceReason: string | null;
	readonly effectiveFrom: Date;
	readonly effectiveTo: Date | null;
}

function assertPositiveId(id: number, label: string): void {
	if (!Number.isInteger(id) || id <= 0) {
		throw new ValidationDomainError(`${label} ต้องเป็นจำนวนเต็มบวก`);
	}
}

function assertUnitPrice(unitPrice: number): number {
	if (
		!Number.isFinite(unitPrice) ||
		unitPrice < 0 ||
		unitPrice > SERVICE_PRICE_MAX_AMOUNT
	) {
		throw new ValidationDomainError("จำนวนเงินราคาบริการไม่ถูกต้อง");
	}
	if (!hasAtMostTwoDecimals(unitPrice)) {
		throw new ValidationDomainError("ราคารองรับทศนิยมไม่เกิน 2 ตำแหน่ง");
	}
	return Number(unitPrice.toFixed(2));
}

function assertEffectiveRange(
	effectiveFrom: Date,
	effectiveTo: Date | null,
): void {
	if (Number.isNaN(effectiveFrom.getTime())) {
		throw new ValidationDomainError("วันที่เริ่มมีผลของราคาไม่ถูกต้อง");
	}
	if (effectiveTo !== null) {
		if (Number.isNaN(effectiveTo.getTime())) {
			throw new ValidationDomainError("วันที่สิ้นสุดของราคาไม่ถูกต้อง");
		}
		if (effectiveTo.getTime() <= effectiveFrom.getTime()) {
			throw new ValidationDomainError("วันที่สิ้นสุดราคาต้องมากกว่าวันที่เริ่มต้นมีผล");
		}
	}
}

export class ServicePrice extends Entity<ServicePriceProps, number> {
	private constructor(servicePriceId: number, props: ServicePriceProps) {
		super(servicePriceId, props);
	}

	static create(params: CreateServicePriceParams): ServicePrice {
		assertPositiveId(params.serviceCatalogId, "serviceCatalogId");
		const unitPrice = assertUnitPrice(params.unitPrice);
		assertEffectiveRange(params.effectiveFrom, params.effectiveTo);

		return new ServicePrice(0, {
			serviceCatalogId: params.serviceCatalogId,
			unitPrice,
			priceReason: normalizeOptionalString(
				params.priceReason,
				"priceReason",
				SERVICE_PRICE_REASON_MAX_LENGTH,
			),
			effectiveFrom: new Date(params.effectiveFrom.getTime()),
			effectiveTo: params.effectiveTo
				? new Date(params.effectiveTo.getTime())
				: null,
			status: params.status,
			createdAt: null,
			updatedAt: null,
		});
	}

	static prepareForDraftUpdate(
		params: UpdateDraftServicePriceParams,
	): ServicePrice {
		assertPositiveId(params.servicePriceId, "servicePriceId");
		const unitPrice = assertUnitPrice(params.unitPrice);
		assertEffectiveRange(params.effectiveFrom, params.effectiveTo);

		return new ServicePrice(params.servicePriceId, {
			serviceCatalogId: 0,
			unitPrice,
			priceReason: normalizeOptionalString(
				params.priceReason,
				"priceReason",
				SERVICE_PRICE_REASON_MAX_LENGTH,
			),
			effectiveFrom: new Date(params.effectiveFrom.getTime()),
			effectiveTo: params.effectiveTo
				? new Date(params.effectiveTo.getTime())
				: null,
			status: "DRAFT",
			createdAt: null,
			updatedAt: null,
		});
	}

	static reconstitute(
		servicePriceId: number,
		props: ReconstituteServicePriceProps,
	): ServicePrice {
		assertPositiveId(servicePriceId, "servicePriceId");
		assertPositiveId(props.serviceCatalogId, "serviceCatalogId");
		const unitPrice = assertUnitPrice(props.unitPrice);
		assertEffectiveRange(props.effectiveFrom, props.effectiveTo);
		if (
			Number.isNaN(props.createdAt.getTime()) ||
			Number.isNaN(props.updatedAt.getTime())
		) {
			throw new ValidationDomainError("วันที่สร้างและแก้ไขราคาบริการต้องถูกต้อง");
		}

		return new ServicePrice(servicePriceId, {
			serviceCatalogId: props.serviceCatalogId,
			unitPrice,
			priceReason: normalizeOptionalString(
				props.priceReason,
				"priceReason",
				SERVICE_PRICE_REASON_MAX_LENGTH,
			),
			effectiveFrom: new Date(props.effectiveFrom.getTime()),
			effectiveTo: props.effectiveTo
				? new Date(props.effectiveTo.getTime())
				: null,
			status: props.status,
			createdAt: new Date(props.createdAt.getTime()),
			updatedAt: new Date(props.updatedAt.getTime()),
		});
	}

	get serviceCatalogId(): number {
		return this.props.serviceCatalogId;
	}

	get unitPrice(): number {
		return this.props.unitPrice;
	}

	get priceReason(): string | null {
		return this.props.priceReason;
	}

	get effectiveFrom(): Date {
		return new Date(this.props.effectiveFrom.getTime());
	}

	get effectiveTo(): Date | null {
		return this.props.effectiveTo
			? new Date(this.props.effectiveTo.getTime())
			: null;
	}

	get status(): ServicePriceStatusDto {
		return this.props.status;
	}

	get createdAt(): Date | null {
		return this.props.createdAt
			? new Date(this.props.createdAt.getTime())
			: null;
	}

	get updatedAt(): Date | null {
		return this.props.updatedAt
			? new Date(this.props.updatedAt.getTime())
			: null;
	}
}
