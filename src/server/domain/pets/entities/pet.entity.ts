import { AggregateRoot } from "#/server/domain/common/aggregate-root.base";
import {
	normalizeOptionalString,
	normalizeRequiredString,
} from "#/server/domain/common/domain-guards";
import {
	UnprocessableEntityDomainError,
	ValidationDomainError,
} from "#/server/domain/common/errors";
import type { CalendarDate } from "#/server/domain/common/value-objects/calendar-date.vo";
import type {
	PetReproductiveStatusDto,
	PetSexDto,
	PetSpeciesGroupDto,
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import {
	PET_BREED_CODE_MAX_LENGTH,
	PET_COLOR_MAX_LENGTH,
	PET_NAME_MAX_LENGTH,
	PET_SPECIES_CODE_MAX_LENGTH,
} from "#/shared/schemas/pets/pet-enums.schema";
import type { PetDetailOwnerSummaryDto } from "#/shared/schemas/pets/pet-responses.schema";
import type { MicrochipNumber } from "../value-objects/microchip-number.vo";
import type { PetCode } from "../value-objects/pet-code.vo";
import type { WeightKg } from "../value-objects/weight-kg.vo";

const TRANSIENT_PET_ID = 0;
const MAX_HISTORY_TEXT_LENGTH = 10_000;

export interface CreatePetParams {
	readonly ownerId: number;
	readonly name: string;
	readonly speciesId: number;
	readonly breedId: number | null;
	readonly sex: PetSexDto;
	readonly reproductiveStatus: PetReproductiveStatusDto;
	readonly dateOfBirth: CalendarDate | null;
	readonly isEstimatedDateOfBirth: boolean;
	readonly color: string | null;
	readonly temperament: PetTemperamentDto;
	readonly microchipNumber: MicrochipNumber | null;
	readonly initialAllergyHistory: string | null;
	readonly initialMedicalHistory: string | null;
	readonly registrationWeightKg: WeightKg | null;
}

export interface UpdatePetProfileParams {
	readonly ownerId: number;
	readonly name: string;
	readonly speciesId: number;
	readonly breedId: number | null;
	readonly sex: PetSexDto;
	readonly reproductiveStatus: PetReproductiveStatusDto;
	readonly dateOfBirth: CalendarDate | null;
	readonly isEstimatedDateOfBirth: boolean;
	readonly color: string | null;
	readonly temperament: PetTemperamentDto;
	readonly microchipNumber: MicrochipNumber | null;
}

export interface PetProps {
	readonly petCode: PetCode | null;
	readonly ownerId: number;
	readonly name: string;
	readonly speciesId: number;
	readonly speciesCode: string | null;
	readonly speciesGroup: PetSpeciesGroupDto | null;
	readonly breedId: number | null;
	readonly breedCode: string | null;
	readonly sex: PetSexDto;
	readonly reproductiveStatus: PetReproductiveStatusDto;
	readonly dateOfBirth: CalendarDate | null;
	readonly isEstimatedDateOfBirth: boolean;
	readonly color: string | null;
	readonly temperament: PetTemperamentDto;
	readonly status: PetStatusDto;
	readonly microchipNumber: MicrochipNumber | null;
	readonly initialAllergyHistory: string | null;
	readonly initialMedicalHistory: string | null;
	readonly registrationWeightKg: WeightKg | null;
	readonly latestWeightKg: WeightKg | null;
	readonly owner: PetDetailOwnerSummaryDto | null;
	readonly createdAt: Date;
	readonly updatedAt: Date;
}

function assertPositiveInt(value: number, fieldName: string): number {
	if (!Number.isInteger(value) || value <= 0) {
		throw new UnprocessableEntityDomainError(`${fieldName} ต้องเป็นจำนวนเต็มบวก`);
	}
	return value;
}

function assertEstimatedDobConsistency(
	dateOfBirth: CalendarDate | null,
	isEstimatedDateOfBirth: boolean,
): void {
	if (dateOfBirth === null && isEstimatedDateOfBirth) {
		throw new UnprocessableEntityDomainError(
			"ไม่สามารถระบุว่าเป็นวันเกิดโดยประมาณได้เมื่อไม่ได้ระบุวันเกิด",
		);
	}
}

function validateAndNormalizeProps(props: PetProps): PetProps {
	if (
		Number.isNaN(props.createdAt.getTime()) ||
		Number.isNaN(props.updatedAt.getTime())
	) {
		throw new ValidationDomainError("วันที่สร้างและวันที่แก้ไขข้อมูลสัตว์เลี้ยงต้องถูกต้อง");
	}
	if (props.updatedAt.getTime() < props.createdAt.getTime()) {
		throw new ValidationDomainError(
			"วันที่อัปเดตข้อมูลสัตว์เลี้ยงต้องไม่เก่ากว่าวันที่สร้างข้อมูล",
		);
	}

	assertEstimatedDobConsistency(
		props.dateOfBirth,
		props.isEstimatedDateOfBirth,
	);

	return {
		petCode: props.petCode,
		ownerId: assertPositiveInt(props.ownerId, "ownerId"),
		name: normalizeRequiredString(props.name, "name", PET_NAME_MAX_LENGTH),
		speciesId: assertPositiveInt(props.speciesId, "speciesId"),
		speciesCode: normalizeOptionalString(
			props.speciesCode,
			"speciesCode",
			PET_SPECIES_CODE_MAX_LENGTH,
		),
		speciesGroup: props.speciesGroup,
		breedId:
			props.breedId === null
				? null
				: assertPositiveInt(props.breedId, "breedId"),
		breedCode: normalizeOptionalString(
			props.breedCode,
			"breedCode",
			PET_BREED_CODE_MAX_LENGTH,
		),
		sex: props.sex,
		reproductiveStatus: props.reproductiveStatus,
		dateOfBirth: props.dateOfBirth,
		isEstimatedDateOfBirth: props.isEstimatedDateOfBirth,
		color: normalizeOptionalString(props.color, "color", PET_COLOR_MAX_LENGTH),
		temperament: props.temperament,
		status: props.status,
		microchipNumber: props.microchipNumber,
		initialAllergyHistory: normalizeOptionalString(
			props.initialAllergyHistory,
			"initialAllergyHistory",
			MAX_HISTORY_TEXT_LENGTH,
		),
		initialMedicalHistory: normalizeOptionalString(
			props.initialMedicalHistory,
			"initialMedicalHistory",
			MAX_HISTORY_TEXT_LENGTH,
		),
		registrationWeightKg: props.registrationWeightKg,
		latestWeightKg: props.latestWeightKg,
		owner: props.owner,
		createdAt: new Date(props.createdAt.getTime()),
		updatedAt: new Date(props.updatedAt.getTime()),
	};
}

export class Pet extends AggregateRoot<PetProps, number> {
	private constructor(petId: number, props: PetProps) {
		super(petId, props);
	}

	static create(params: CreatePetParams): Pet {
		const now = new Date();
		const validated = validateAndNormalizeProps({
			petCode: null,
			ownerId: params.ownerId,
			name: params.name,
			speciesId: params.speciesId,
			speciesCode: null,
			speciesGroup: null,
			breedId: params.breedId,
			breedCode: null,
			sex: params.sex,
			reproductiveStatus: params.reproductiveStatus,
			dateOfBirth: params.dateOfBirth,
			isEstimatedDateOfBirth: params.isEstimatedDateOfBirth,
			color: params.color,
			temperament: params.temperament,
			status: "ACTIVE",
			microchipNumber: params.microchipNumber,
			initialAllergyHistory: params.initialAllergyHistory,
			initialMedicalHistory: params.initialMedicalHistory,
			registrationWeightKg: params.registrationWeightKg,
			latestWeightKg: params.registrationWeightKg,
			owner: null,
			createdAt: now,
			updatedAt: now,
		});

		const pet = new Pet(TRANSIENT_PET_ID, validated);
		pet.addDomainEvent({
			eventName: "PetRegistered",
			occurredAt: now,
		});
		return pet;
	}

	static prepareForUpdate(petId: number, params: UpdatePetProfileParams): Pet {
		if (!Number.isInteger(petId) || petId <= 0) {
			throw new ValidationDomainError("รหัสสัตว์เลี้ยงที่ต้องการแก้ไขต้องเป็นจำนวนเต็มบวก");
		}
		const now = new Date();
		const validated = validateAndNormalizeProps({
			petCode: null,
			ownerId: params.ownerId,
			name: params.name,
			speciesId: params.speciesId,
			speciesCode: null,
			speciesGroup: null,
			breedId: params.breedId,
			breedCode: null,
			sex: params.sex,
			reproductiveStatus: params.reproductiveStatus,
			dateOfBirth: params.dateOfBirth,
			isEstimatedDateOfBirth: params.isEstimatedDateOfBirth,
			color: params.color,
			temperament: params.temperament,
			status: "ACTIVE",
			microchipNumber: params.microchipNumber,
			initialAllergyHistory: null,
			initialMedicalHistory: null,
			registrationWeightKg: null,
			latestWeightKg: null,
			owner: null,
			createdAt: now,
			updatedAt: now,
		});

		const pet = new Pet(petId, validated);
		pet.addDomainEvent({
			eventName: "PetUpdated",
			occurredAt: now,
		});
		return pet;
	}

	static reconstitute(petId: number, props: PetProps): Pet {
		if (!Number.isInteger(petId) || petId <= 0) {
			throw new ValidationDomainError("รหัสสัตว์เลี้ยงที่บันทึกไว้ต้องเป็นจำนวนเต็มบวก");
		}
		if (
			props.petCode === null ||
			props.speciesCode === null ||
			props.speciesGroup === null ||
			props.owner === null
		) {
			throw new ValidationDomainError(
				"ข้อมูลสัตว์เลี้ยงที่บันทึกไว้ไม่สมบูรณ์ (ขาดรหัส ชนิด หรือข้อมูลเจ้าของ)",
			);
		}
		return new Pet(petId, validateAndNormalizeProps(props));
	}

	get petCode(): PetCode | null {
		return this.props.petCode;
	}

	get ownerId(): number {
		return this.props.ownerId;
	}

	get name(): string {
		return this.props.name;
	}

	get speciesId(): number {
		return this.props.speciesId;
	}

	get speciesCode(): string | null {
		return this.props.speciesCode;
	}

	get speciesGroup(): PetSpeciesGroupDto | null {
		return this.props.speciesGroup;
	}

	get breedId(): number | null {
		return this.props.breedId;
	}

	get breedCode(): string | null {
		return this.props.breedCode;
	}

	get sex(): PetSexDto {
		return this.props.sex;
	}

	get reproductiveStatus(): PetReproductiveStatusDto {
		return this.props.reproductiveStatus;
	}

	get dateOfBirth(): CalendarDate | null {
		return this.props.dateOfBirth;
	}

	get isEstimatedDateOfBirth(): boolean {
		return this.props.isEstimatedDateOfBirth;
	}

	get color(): string | null {
		return this.props.color;
	}

	get temperament(): PetTemperamentDto {
		return this.props.temperament;
	}

	get status(): PetStatusDto {
		return this.props.status;
	}

	get microchipNumber(): MicrochipNumber | null {
		return this.props.microchipNumber;
	}

	get initialAllergyHistory(): string | null {
		return this.props.initialAllergyHistory;
	}

	get initialMedicalHistory(): string | null {
		return this.props.initialMedicalHistory;
	}

	get registrationWeightKg(): WeightKg | null {
		return this.props.registrationWeightKg;
	}

	get latestWeightKg(): WeightKg | null {
		return this.props.latestWeightKg;
	}

	get owner(): PetDetailOwnerSummaryDto | null {
		return this.props.owner;
	}

	get createdAt(): Date {
		return new Date(this.props.createdAt.getTime());
	}

	get updatedAt(): Date {
		return new Date(this.props.updatedAt.getTime());
	}
}
