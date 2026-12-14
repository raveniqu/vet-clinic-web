import { normalizeRequiredString } from "#/server/domain/common/domain-guards";
import { Entity } from "#/server/domain/common/entity.base";
import { ValidationDomainError } from "#/server/domain/common/errors";
import type { IndividualPrefix } from "#/server/domain/owners/types/owner.types";
import { isIndividualPrefix } from "#/server/domain/owners/types/owner.types";

const TRANSIENT_EMERGENCY_ID = 0;

export interface EmergencyRegistrationProps {
	readonly prefix: IndividualPrefix;
	readonly firstName: string;
	readonly phoneNumber: string;
	readonly petName: string;
	readonly petSpeciesId: number;
}

export interface CreateEmergencyRegistrationParams {
	readonly prefix: IndividualPrefix;
	readonly firstName: string;
	readonly phoneNumber: string;
	readonly petName: string;
	readonly petSpeciesId: number;
}

export class EmergencyRegistration extends Entity<
	EmergencyRegistrationProps,
	number
> {
	private constructor(id: number, props: EmergencyRegistrationProps) {
		super(id, props);
	}

	static create(
		params: CreateEmergencyRegistrationParams,
	): EmergencyRegistration {
		if (!isIndividualPrefix(params.prefix)) {
			throw new ValidationDomainError(
				`คำนำหน้า "${params.prefix}" ไม่ถูกต้องสำหรับการลงทะเบียนฉุกเฉิน`,
			);
		}
		if (!Number.isInteger(params.petSpeciesId) || params.petSpeciesId <= 0) {
			throw new ValidationDomainError("รหัสชนิดสัตว์เลี้ยงต้องเป็นจำนวนเต็มบวก");
		}

		return new EmergencyRegistration(TRANSIENT_EMERGENCY_ID, {
			prefix: params.prefix,
			firstName: normalizeRequiredString(params.firstName, "firstName", 255),
			phoneNumber: normalizeRequiredString(
				params.phoneNumber,
				"phoneNumber",
				30,
			),
			petName: normalizeRequiredString(params.petName, "petName", 150),
			petSpeciesId: params.petSpeciesId,
		});
	}

	get prefix(): IndividualPrefix {
		return this.props.prefix;
	}

	get firstName(): string {
		return this.props.firstName;
	}

	get phoneNumber(): string {
		return this.props.phoneNumber;
	}

	get petName(): string {
		return this.props.petName;
	}

	get petSpeciesId(): number {
		return this.props.petSpeciesId;
	}
}
