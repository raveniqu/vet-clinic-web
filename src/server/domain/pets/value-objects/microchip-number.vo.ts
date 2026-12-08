import { UnprocessableEntityDomainError } from "#/server/domain/common/errors";
import { ValueObject } from "#/server/domain/common/value-object.base";

const MICROCHIP_PATTERN = /^[0-9]{15}$/;

export class MicrochipNumber extends ValueObject<{ readonly value: string }> {
	private constructor(value: string) {
		super({ value });
	}

	static create(raw: string): MicrochipNumber {
		const normalized = raw.trim();
		if (!MICROCHIP_PATTERN.test(normalized)) {
			throw new UnprocessableEntityDomainError(
				"หมายเลขไมโครชิปต้องเป็นตัวเลข 15 หลัก",
			);
		}
		return new MicrochipNumber(normalized);
	}

	get value(): string {
		return this.props.value;
	}
}
