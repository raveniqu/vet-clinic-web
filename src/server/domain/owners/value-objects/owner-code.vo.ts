import { ValidationDomainError } from "#/server/domain/common/errors";
import { ValueObject } from "#/server/domain/common/value-object.base";
import {
	OWNER_CODE_MAX_LENGTH,
	OWNER_CODE_PATTERN,
} from "#/shared/schemas/owners/owner-enums.schema";

export class OwnerCode extends ValueObject<{ readonly value: string }> {
	private constructor(value: string) {
		super({ value });
	}

	static create(raw: string): OwnerCode {
		const normalized = raw.trim();
		if (
			normalized.length > OWNER_CODE_MAX_LENGTH ||
			!OWNER_CODE_PATTERN.test(normalized)
		) {
			throw new ValidationDomainError(
				`รหัสเจ้าของ "${raw}" ไม่ถูกต้อง รูปแบบที่ต้องการคือ OWN-YYYYMM-XXNNNN`,
			);
		}
		return new OwnerCode(normalized);
	}

	get value(): string {
		return this.props.value;
	}
}
