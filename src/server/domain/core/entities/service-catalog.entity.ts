import {
	normalizeOptionalString,
	normalizeRequiredString,
} from "#/server/domain/common/domain-guards";
import { Entity } from "#/server/domain/common/entity.base";
import { ValidationDomainError } from "#/server/domain/common/errors";
import type {
	ServiceCatalogStatusDto,
	ServicePriceEditableStatusDto,
	StandardServiceCategoryCodeDto,
} from "#/shared/schemas/core/core-enums.schema";
import {
	hasAtMostTwoDecimals,
	SERVICE_BUFFER_MAX_MINUTES,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DURATION_MAX_MINUTES,
	SERVICE_DURATION_MIN_MINUTES,
	SERVICE_NAME_MAX_LENGTH,
	SERVICE_PRICE_MAX_AMOUNT,
	SERVICE_PRICE_REASON_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";

export interface InitialServicePriceParams {
	readonly unitPrice: number;
	readonly priceReason: string | null;
	readonly effectiveFrom: Date;
	readonly effectiveTo: Date | null;
	readonly status: ServicePriceEditableStatusDto;
}

export interface ServiceCatalogProps {
	readonly serviceName: string;
	readonly serviceCategoryId: number;
	readonly categoryCode: StandardServiceCategoryCodeDto | null;
	readonly description: string | null;
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
	readonly requiresAppointment: boolean;
	readonly requiresVeterinarian: boolean;
	readonly isTaxable: boolean;
	readonly status: ServiceCatalogStatusDto;
	readonly createdAt: Date | null;
	readonly updatedAt: Date | null;
}

export interface ReconstituteServiceCatalogProps {
	readonly serviceName: string;
	readonly serviceCategoryId: number;
	readonly categoryCode: StandardServiceCategoryCodeDto | null;
	readonly description: string | null;
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
	readonly requiresAppointment: boolean;
	readonly requiresVeterinarian: boolean;
	readonly isTaxable: boolean;
	readonly status: ServiceCatalogStatusDto;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

export interface CreateServiceCatalogParams {
	readonly serviceName: string;
	readonly serviceCategoryId: number;
	readonly description: string | null;
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
	readonly requiresAppointment: boolean;
	readonly requiresVeterinarian: boolean;
	readonly isTaxable: boolean;
	readonly status: ServiceCatalogStatusDto;
	readonly initialPrice: InitialServicePriceParams;
}

export interface UpdateServiceCatalogParams {
	readonly serviceCatalogId: number;
	readonly serviceName: string;
	readonly serviceCategoryId: number;
	readonly description: string | null;
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
	readonly requiresAppointment: boolean;
	readonly requiresVeterinarian: boolean;
	readonly isTaxable: boolean;
	readonly status: ServiceCatalogStatusDto;
}

function assertPositiveId(id: number, label: string): void {
	if (!Number.isInteger(id) || id <= 0) {
		throw new ValidationDomainError(`${label} ต้องเป็นจำนวนเต็มบวก`);
	}
}

function assertDurationAndBuffers(
	duration: number,
	preBuffer: number,
	postBuffer: number,
): void {
	if (
		!Number.isInteger(duration) ||
		duration < SERVICE_DURATION_MIN_MINUTES ||
		duration > SERVICE_DURATION_MAX_MINUTES
	) {
		throw new ValidationDomainError(
			`ระยะเวลาบริการต้องอยู่ระหว่าง ${SERVICE_DURATION_MIN_MINUTES} ถึง ${SERVICE_DURATION_MAX_MINUTES} นาที`,
		);
	}
	if (
		!Number.isInteger(preBuffer) ||
		preBuffer < 0 ||
		preBuffer > SERVICE_BUFFER_MAX_MINUTES
	) {
		throw new ValidationDomainError(
			`เวลาเตรียมก่อนบริการต้องอยู่ระหว่าง 0 ถึง ${SERVICE_BUFFER_MAX_MINUTES} นาที`,
		);
	}
	if (
		!Number.isInteger(postBuffer) ||
		postBuffer < 0 ||
		postBuffer > SERVICE_BUFFER_MAX_MINUTES
	) {
		throw new ValidationDomainError(
			`เวลาเก็บหลังบริการต้องอยู่ระหว่าง 0 ถึง ${SERVICE_BUFFER_MAX_MINUTES} นาที`,
		);
	}
}

function normalizeInitialPrice(
	initialPrice: InitialServicePriceParams,
): InitialServicePriceParams {
	if (
		!Number.isFinite(initialPrice.unitPrice) ||
		initialPrice.unitPrice < 0 ||
		initialPrice.unitPrice > SERVICE_PRICE_MAX_AMOUNT
	) {
		throw new ValidationDomainError("ราคาตั้งต้นไม่ถูกต้อง");
	}
	if (!hasAtMostTwoDecimals(initialPrice.unitPrice)) {
		throw new ValidationDomainError("ราคารองรับทศนิยมไม่เกิน 2 ตำแหน่ง");
	}
	if (Number.isNaN(initialPrice.effectiveFrom.getTime())) {
		throw new ValidationDomainError("วันที่เริ่มต้นราคาตั้งต้นไม่ถูกต้อง");
	}
	if (initialPrice.effectiveTo !== null) {
		if (Number.isNaN(initialPrice.effectiveTo.getTime())) {
			throw new ValidationDomainError("วันที่สิ้นสุดราคาตั้งต้นไม่ถูกต้อง");
		}
		if (
			initialPrice.effectiveTo.getTime() <= initialPrice.effectiveFrom.getTime()
		) {
			throw new ValidationDomainError("วันที่สิ้นสุดราคาต้องมากกว่าวันที่เริ่มต้นมีผล");
		}
	}

	return {
		unitPrice: Number(initialPrice.unitPrice.toFixed(2)),
		priceReason: normalizeOptionalString(
			initialPrice.priceReason,
			"priceReason",
			SERVICE_PRICE_REASON_MAX_LENGTH,
		),
		effectiveFrom: new Date(initialPrice.effectiveFrom.getTime()),
		effectiveTo: initialPrice.effectiveTo
			? new Date(initialPrice.effectiveTo.getTime())
			: null,
		status: initialPrice.status,
	};
}

export class ServiceCatalog extends Entity<ServiceCatalogProps, number> {
	private constructor(
		serviceCatalogId: number,
		props: ServiceCatalogProps,
		private readonly _initialPrice: InitialServicePriceParams | null = null,
	) {
		super(serviceCatalogId, props);
	}

	static create(params: CreateServiceCatalogParams): ServiceCatalog {
		assertPositiveId(params.serviceCategoryId, "serviceCategoryId");
		assertDurationAndBuffers(
			params.defaultDurationMinutes,
			params.preBufferMinutes,
			params.postBufferMinutes,
		);

		return new ServiceCatalog(
			0,
			{
				serviceName: normalizeRequiredString(
					params.serviceName,
					"serviceName",
					SERVICE_NAME_MAX_LENGTH,
				),
				serviceCategoryId: params.serviceCategoryId,
				categoryCode: null,
				description: normalizeOptionalString(
					params.description,
					"description",
					SERVICE_DESCRIPTION_MAX_LENGTH,
				),
				defaultDurationMinutes: params.defaultDurationMinutes,
				preBufferMinutes: params.preBufferMinutes,
				postBufferMinutes: params.postBufferMinutes,
				requiresAppointment: params.requiresAppointment,
				requiresVeterinarian: params.requiresVeterinarian,
				isTaxable: params.isTaxable,
				status: params.status,
				createdAt: null,
				updatedAt: null,
			},
			normalizeInitialPrice(params.initialPrice),
		);
	}

	static prepareForUpdate(params: UpdateServiceCatalogParams): ServiceCatalog {
		assertPositiveId(params.serviceCatalogId, "serviceCatalogId");
		assertPositiveId(params.serviceCategoryId, "serviceCategoryId");
		assertDurationAndBuffers(
			params.defaultDurationMinutes,
			params.preBufferMinutes,
			params.postBufferMinutes,
		);

		return new ServiceCatalog(params.serviceCatalogId, {
			serviceName: normalizeRequiredString(
				params.serviceName,
				"serviceName",
				SERVICE_NAME_MAX_LENGTH,
			),
			serviceCategoryId: params.serviceCategoryId,
			categoryCode: null,
			description: normalizeOptionalString(
				params.description,
				"description",
				SERVICE_DESCRIPTION_MAX_LENGTH,
			),
			defaultDurationMinutes: params.defaultDurationMinutes,
			preBufferMinutes: params.preBufferMinutes,
			postBufferMinutes: params.postBufferMinutes,
			requiresAppointment: params.requiresAppointment,
			requiresVeterinarian: params.requiresVeterinarian,
			isTaxable: params.isTaxable,
			status: params.status,
			createdAt: null,
			updatedAt: null,
		});
	}

	static reconstitute(
		serviceCatalogId: number,
		props: ReconstituteServiceCatalogProps,
	): ServiceCatalog {
		assertPositiveId(serviceCatalogId, "serviceCatalogId");
		assertPositiveId(props.serviceCategoryId, "serviceCategoryId");
		assertDurationAndBuffers(
			props.defaultDurationMinutes,
			props.preBufferMinutes,
			props.postBufferMinutes,
		);
		if (
			Number.isNaN(props.createdAt.getTime()) ||
			Number.isNaN(props.updatedAt.getTime())
		) {
			throw new ValidationDomainError("วันที่สร้างและแก้ไขรายการบริการต้องถูกต้อง");
		}

		return new ServiceCatalog(serviceCatalogId, {
			serviceName: normalizeRequiredString(
				props.serviceName,
				"serviceName",
				SERVICE_NAME_MAX_LENGTH,
			),
			serviceCategoryId: props.serviceCategoryId,
			categoryCode: props.categoryCode,
			description: normalizeOptionalString(
				props.description,
				"description",
				SERVICE_DESCRIPTION_MAX_LENGTH,
			),
			defaultDurationMinutes: props.defaultDurationMinutes,
			preBufferMinutes: props.preBufferMinutes,
			postBufferMinutes: props.postBufferMinutes,
			requiresAppointment: props.requiresAppointment,
			requiresVeterinarian: props.requiresVeterinarian,
			isTaxable: props.isTaxable,
			status: props.status,
			createdAt: new Date(props.createdAt.getTime()),
			updatedAt: new Date(props.updatedAt.getTime()),
		});
	}

	get serviceName(): string {
		return this.props.serviceName;
	}

	get serviceCategoryId(): number {
		return this.props.serviceCategoryId;
	}

	get categoryCode(): StandardServiceCategoryCodeDto | null {
		return this.props.categoryCode;
	}

	get description(): string | null {
		return this.props.description;
	}

	get defaultDurationMinutes(): number {
		return this.props.defaultDurationMinutes;
	}

	get preBufferMinutes(): number {
		return this.props.preBufferMinutes;
	}

	get postBufferMinutes(): number {
		return this.props.postBufferMinutes;
	}

	get requiresAppointment(): boolean {
		return this.props.requiresAppointment;
	}

	get requiresVeterinarian(): boolean {
		return this.props.requiresVeterinarian;
	}

	get isTaxable(): boolean {
		return this.props.isTaxable;
	}

	get status(): ServiceCatalogStatusDto {
		return this.props.status;
	}

	get initialPrice(): InitialServicePriceParams | null {
		return this._initialPrice;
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
