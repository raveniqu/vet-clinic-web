import { ValidationDomainError } from "#/server/domain/common/errors";
import { ValueObject } from "#/server/domain/common/value-object.base";
import {
	PET_CODE_MAX_LENGTH,
	PET_CODE_PATTERN,
} from "#/shared/schemas/pets/pet-enums.schema";

export class PetCode extends ValueObject<{ readonly value: string }> {
	private constructor(value: string) {
		super({ value });
	}

	static create(raw: string): PetCode {
		const normalized = raw.trim();
		if (
			normalized.length > PET_CODE_MAX_LENGTH ||
			!PET_CODE_PATTERN.test(normalized)
		) {
			throw new ValidationDomainError(
				`รหัสสัตว์เลี้ยง "${raw}" ไม่ถูกต้อง รูปแบบที่ต้องการคือ PET-YYYYMM-XXNNNN`,
			);
		}
		return new PetCode(normalized);
	}

	get value(): string {
		return this.props.value;
	}
}
