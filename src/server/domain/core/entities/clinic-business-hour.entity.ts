import { Entity } from "#/server/domain/common/entity.base";
import { ValidationDomainError } from "#/server/domain/common/errors";
import { CLINIC_BUSINESS_TIME_PATTERN } from "#/shared/schemas/core/core-enums.schema";

export interface ClinicBusinessHourProps {
	readonly dayOfWeek: number | null;
	readonly openTime: string;
	readonly closeTime: string;
	readonly isOpen: boolean;
	readonly createdAt: Date | null;
	readonly updatedAt: Date | null;
}

export interface ReconstituteClinicBusinessHourProps {
	readonly dayOfWeek: number;
	readonly openTime: string;
	readonly closeTime: string;
	readonly isOpen: boolean;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

export interface UpdateClinicBusinessHourParams {
	readonly businessHourId: number;
	readonly openTime: string;
	readonly closeTime: string;
	readonly isOpen: boolean;
}

function assertPositiveBusinessHourId(businessHourId: number): void {
	if (!Number.isInteger(businessHourId) || businessHourId <= 0) {
		throw new ValidationDomainError("รหัสเวลาทำการต้องเป็นจำนวนเต็มบวก");
	}
}

function assertValidTimeRange(openTime: string, closeTime: string): void {
	if (!CLINIC_BUSINESS_TIME_PATTERN.test(openTime)) {
		throw new ValidationDomainError("รูปแบบเวลาเปิดทำการต้องเป็น HH:mm");
	}
	if (!CLINIC_BUSINESS_TIME_PATTERN.test(closeTime)) {
		throw new ValidationDomainError("รูปแบบเวลาปิดทำการต้องเป็น HH:mm");
	}
	if (closeTime <= openTime) {
		throw new ValidationDomainError("เวลาปิดต้องมากกว่าเวลาเปิดทำการ");
	}
}

export class ClinicBusinessHour extends Entity<
	ClinicBusinessHourProps,
	number
> {
	private constructor(businessHourId: number, props: ClinicBusinessHourProps) {
		super(businessHourId, props);
	}

	static reconstitute(
		businessHourId: number,
		props: ReconstituteClinicBusinessHourProps,
	): ClinicBusinessHour {
		assertPositiveBusinessHourId(businessHourId);
		if (
			!Number.isInteger(props.dayOfWeek) ||
			props.dayOfWeek < 1 ||
			props.dayOfWeek > 7
		) {
			throw new ValidationDomainError("dayOfWeek ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 7");
		}
		assertValidTimeRange(props.openTime, props.closeTime);
		if (
			Number.isNaN(props.createdAt.getTime()) ||
			Number.isNaN(props.updatedAt.getTime())
		) {
			throw new ValidationDomainError("วันที่สร้างและวันที่แก้ไขเวลาทำการต้องถูกต้อง");
		}
		if (props.updatedAt.getTime() < props.createdAt.getTime()) {
			throw new ValidationDomainError(
				"วันที่อัปเดตเวลาทำการต้องไม่เก่ากว่าวันที่สร้างข้อมูล",
			);
		}

		return new ClinicBusinessHour(businessHourId, {
			dayOfWeek: props.dayOfWeek,
			openTime: props.openTime,
			closeTime: props.closeTime,
			isOpen: props.isOpen,
			createdAt: new Date(props.createdAt.getTime()),
			updatedAt: new Date(props.updatedAt.getTime()),
		});
	}

	static prepareForUpdate(
		params: UpdateClinicBusinessHourParams,
	): ClinicBusinessHour {
		assertPositiveBusinessHourId(params.businessHourId);
		assertValidTimeRange(params.openTime, params.closeTime);

		return new ClinicBusinessHour(params.businessHourId, {
			dayOfWeek: null,
			openTime: params.openTime,
			closeTime: params.closeTime,
			isOpen: params.isOpen,
			createdAt: null,
			updatedAt: null,
		});
	}

	get dayOfWeek(): number | null {
		return this.props.dayOfWeek;
	}

	get openTime(): string {
		return this.props.openTime;
	}

	get closeTime(): string {
		return this.props.closeTime;
	}

	get isOpen(): boolean {
		return this.props.isOpen;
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
