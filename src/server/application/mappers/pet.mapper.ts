import {
	UnprocessableEntityDomainError,
	ValidationDomainError,
} from "#/server/domain/common/errors";
import { CalendarDate } from "#/server/domain/common/value-objects/calendar-date.vo";
import type {
	CreatePetParams,
	Pet,
	UpdatePetProfileParams,
} from "#/server/domain/pets/entities/pet.entity";
import type { RecordPetWeightPersistenceInput } from "#/server/domain/pets/interfaces/pet.interface";
import { MicrochipNumber } from "#/server/domain/pets/value-objects/microchip-number.vo";
import { WeightKg } from "#/server/domain/pets/value-objects/weight-kg.vo";
import type {
	RecordPetWeightInput,
	RegisterPetInput,
	UpdatePetPayload,
} from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetDetailResponse } from "#/shared/schemas/pets/pet-responses.schema";

function mapCommonProfileParams(
	payload: UpdatePetPayload,
): UpdatePetProfileParams {
	return {
		ownerId: payload.ownerId,
		name: payload.name,
		speciesId: payload.speciesId,
		breedId: payload.breedId,
		sex: payload.sex,
		reproductiveStatus: payload.reproductiveStatus,
		dateOfBirth: payload.dateOfBirth
			? CalendarDate.createPastOrToday(payload.dateOfBirth)
			: null,
		isEstimatedDateOfBirth: payload.isEstimatedDateOfBirth,
		color: payload.color,
		temperament: payload.temperament,
		microchipNumber: payload.microchipNumber
			? MicrochipNumber.create(payload.microchipNumber)
			: null,
	};
}

export class PetMapper {
	static toCreateParams(payload: RegisterPetInput): CreatePetParams {
		return {
			...mapCommonProfileParams(payload),
			initialAllergyHistory: payload.initialAllergyHistory,
			initialMedicalHistory: payload.initialMedicalHistory,
			registrationWeightKg:
				payload.registrationWeightKg === null
					? null
					: WeightKg.create(payload.registrationWeightKg),
		};
	}

	static toUpdateParams(payload: UpdatePetPayload): UpdatePetProfileParams {
		return mapCommonProfileParams(payload);
	}

	static toRecordWeightParams(
		payload: RecordPetWeightInput,
	): RecordPetWeightPersistenceInput {
		let measuredAt: string | null = null;
		if (payload.measuredAt && payload.measuredAt.trim().length > 0) {
			const trimmed = payload.measuredAt.trim();
			const parsed = new Date(trimmed);
			if (Number.isNaN(parsed.getTime())) {
				throw new ValidationDomainError("รูปแบบวันที่และเวลาวัดน้ำหนักไม่ถูกต้อง");
			}
			if (parsed.getTime() > Date.now() + 60_000) {
				throw new UnprocessableEntityDomainError(
					"เวลาที่บันทึกน้ำหนักต้องไม่เป็นเวลาในอนาคต",
				);
			}
			measuredAt = trimmed;
		}

		return {
			petId: payload.petId,
			weightKg: WeightKg.create(payload.newWeightKg),
			measuredAt,
		};
	}

	static toDto(pet: Pet): PetDetailResponse {
		if (!pet.petCode || !pet.speciesCode || !pet.speciesGroup || !pet.owner) {
			throw new ValidationDomainError(
				"ไม่สามารถแปลง Pet Entity ที่ยังไม่ได้ระบุรหัส ชนิด หรือเจ้าของเป็น DTO ได้",
			);
		}

		return {
			petId: pet.id,
			petName: pet.name,
			petCode: pet.petCode.value,
			speciesId: pet.speciesId,
			speciesCode: pet.speciesCode,
			speciesGroup: pet.speciesGroup,
			breedId: pet.breedId,
			breedCode: pet.breedCode,
			sex: pet.sex,
			dateOfBirth: pet.dateOfBirth ? pet.dateOfBirth.isoDate : null,
			isEstimatedDateOfBirth: pet.isEstimatedDateOfBirth,
			reproductiveStatus: pet.reproductiveStatus,
			color: pet.color,
			temperament: pet.temperament,
			status: pet.status,
			microchipNumber: pet.microchipNumber ? pet.microchipNumber.value : null,
			initialAllergyHistory: pet.initialAllergyHistory,
			initialMedicalHistory: pet.initialMedicalHistory,
			registrationWeightKg: pet.registrationWeightKg
				? pet.registrationWeightKg.value
				: null,
			latestWeightKg: pet.latestWeightKg ? pet.latestWeightKg.value : null,
			createdAt: pet.createdAt.toISOString(),
			updatedAt: pet.updatedAt.toISOString(),
			owner: pet.owner,
		};
	}
}
