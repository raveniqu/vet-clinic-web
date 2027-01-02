import {
	normalizeOptionalString,
	normalizeRequiredString,
} from "#/server/domain/common/domain-guards";
import { Entity } from "#/server/domain/common/entity.base";
import { ValidationDomainError } from "#/server/domain/common/errors";
import type { StandardServiceCategoryCodeDto } from "#/shared/schemas/core/core-enums.schema";
import {
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DISPLAY_ORDER_MAX,
	standardServiceCategoryCodeSchema,
} from "#/shared/schemas/core/core-enums.schema";

export interface ServiceCategoryProps {
	readonly categoryCode: StandardServiceCategoryCodeDto | null;
	readonly categoryName: string;
	readonly description: string | null;
	readonly parentCategoryId: number | null;
	readonly isCustom: boolean;
	readonly displayOrder: number | null;
	readonly createdAt: Date | null;
	readonly updatedAt: Date | null;
}

export interface ReconstituteServiceCategoryProps {
	readonly categoryCode: StandardServiceCategoryCodeDto | null;
	readonly categoryName: string;
	readonly description: string | null;
	readonly parentCategoryId: number | null;
	readonly isCustom: boolean;
	readonly displayOrder: number;
	readonly createdAt: Date;
	readonly updatedAt: Date;
	readonly subcategories?: readonly ServiceCategory[];
}

export interface CreateServiceCategoryParams {
	readonly categoryName: string;
	readonly description: string | null;
	readonly parentCategoryId: number;
}

export interface UpdateServiceCategoryParams {
	readonly serviceCategoryId: number;
	readonly categoryName: string;
	readonly description: string | null;
	readonly parentCategoryId: number | null;
}

function assertPositiveId(id: number, label: string): void {
	if (!Number.isInteger(id) || id <= 0) {
		throw new ValidationDomainError(`${label} ต้องเป็นจำนวนเต็มบวก`);
	}
}

export class ServiceCategory extends Entity<ServiceCategoryProps, number> {
	private constructor(
		serviceCategoryId: number,
		props: ServiceCategoryProps,
		private readonly _subcategories: readonly ServiceCategory[] = [],
	) {
		super(serviceCategoryId, props);
	}

	static create(params: CreateServiceCategoryParams): ServiceCategory {
		assertPositiveId(params.parentCategoryId, "parentCategoryId");
		return new ServiceCategory(0, {
			categoryCode: null,
			categoryName: normalizeRequiredString(
				params.categoryName,
				"categoryName",
				SERVICE_CATEGORY_NAME_MAX_LENGTH,
			),
			description: normalizeOptionalString(
				params.description,
				"description",
				SERVICE_DESCRIPTION_MAX_LENGTH,
			),
			parentCategoryId: params.parentCategoryId,
			isCustom: true,
			displayOrder: null,
			createdAt: null,
			updatedAt: null,
		});
	}

	static prepareForUpdate(
		params: UpdateServiceCategoryParams,
	): ServiceCategory {
		assertPositiveId(params.serviceCategoryId, "serviceCategoryId");
		if (params.parentCategoryId !== null) {
			assertPositiveId(params.parentCategoryId, "parentCategoryId");
			if (params.parentCategoryId === params.serviceCategoryId) {
				throw new ValidationDomainError("หมวดหมู่ไม่สามารถสังกัดภายใต้ตนเองได้");
			}
		}

		return new ServiceCategory(params.serviceCategoryId, {
			categoryCode: null,
			categoryName: normalizeRequiredString(
				params.categoryName,
				"categoryName",
				SERVICE_CATEGORY_NAME_MAX_LENGTH,
			),
			description: normalizeOptionalString(
				params.description,
				"description",
				SERVICE_DESCRIPTION_MAX_LENGTH,
			),
			parentCategoryId: params.parentCategoryId,
			isCustom: true,
			displayOrder: null,
			createdAt: null,
			updatedAt: null,
		});
	}

	static reconstitute(
		serviceCategoryId: number,
		props: ReconstituteServiceCategoryProps,
	): ServiceCategory {
		assertPositiveId(serviceCategoryId, "serviceCategoryId");
		if (props.categoryCode !== null) {
			const parsedCode = standardServiceCategoryCodeSchema.safeParse(
				props.categoryCode,
			);
			if (!parsedCode.success) {
				throw new ValidationDomainError("รหัสหมวดบริการมาตรฐานไม่ถูกต้อง");
			}
		}
		if (
			!Number.isInteger(props.displayOrder) ||
			props.displayOrder < 0 ||
			props.displayOrder > SERVICE_DISPLAY_ORDER_MAX
		) {
			throw new ValidationDomainError("ลำดับแสดงผลหมวดบริการไม่ถูกต้อง");
		}
		if (
			Number.isNaN(props.createdAt.getTime()) ||
			Number.isNaN(props.updatedAt.getTime())
		) {
			throw new ValidationDomainError("วันที่สร้างและแก้ไขหมวดบริการต้องถูกต้อง");
		}

		return new ServiceCategory(
			serviceCategoryId,
			{
				categoryCode: props.categoryCode,
				categoryName: normalizeRequiredString(
					props.categoryName,
					"categoryName",
					SERVICE_CATEGORY_NAME_MAX_LENGTH,
				),
				description: normalizeOptionalString(
					props.description,
					"description",
					SERVICE_DESCRIPTION_MAX_LENGTH,
				),
				parentCategoryId: props.parentCategoryId,
				isCustom: props.isCustom,
				displayOrder: props.displayOrder,
				createdAt: new Date(props.createdAt.getTime()),
				updatedAt: new Date(props.updatedAt.getTime()),
			},
			props.subcategories ? [...props.subcategories] : [],
		);
	}

	get categoryCode(): StandardServiceCategoryCodeDto | null {
		return this.props.categoryCode;
	}

	get categoryName(): string {
		return this.props.categoryName;
	}

	get description(): string | null {
		return this.props.description;
	}

	get parentCategoryId(): number | null {
		return this.props.parentCategoryId;
	}

	get isCustom(): boolean {
		return this.props.isCustom;
	}

	get displayOrder(): number | null {
		return this.props.displayOrder;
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

	get subcategories(): readonly ServiceCategory[] {
		return [...this._subcategories];
	}
}
