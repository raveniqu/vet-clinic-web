import { UnprocessableEntityDomainError } from "#/server/domain/common/errors";
import { ValueObject } from "#/server/domain/common/value-object.base";
import { PET_MAX_WEIGHT_KG } from "#/shared/schemas/pets/pet-enums.schema";

export class WeightKg extends ValueObject<{ readonly value: number }> {
	private constructor(value: number) {
		super({ value });
	}

	static create(raw: number): WeightKg {
		if (!Number.isFinite(raw) || raw <= 0 || raw > PET_MAX_WEIGHT_KG) {
			throw new UnprocessableEntityDomainError(
				`น้ำหนักต้องมากกว่า 0 และไม่เกิน ${PET_MAX_WEIGHT_KG} กก.`,
			);
		}
		const scaled = Math.round(raw * 1000);
		if (Math.abs(raw * 1000 - scaled) >= 1e-6) {
			throw new UnprocessableEntityDomainError("น้ำหนักรองรับทศนิยมไม่เกิน 3 ตำแหน่ง");
		}
		return new WeightKg(raw);
	}

	get value(): number {
		return this.props.value;
	}
}
