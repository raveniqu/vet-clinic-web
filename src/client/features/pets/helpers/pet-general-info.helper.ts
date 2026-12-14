import { formatMicrochipNumber } from "#/client/features/pets/helpers/pet-form-mapper.helper";
import {
	formatPetAge,
	formatPhoneNumber,
	formatThaiLongDate,
} from "#/client/shared/helpers/formatters";
import {
	formatFullAddress,
	getOwnerDisplayName,
	OWNER_TYPE_LABEL_MAP,
	PREFIX_LABEL_MAP,
} from "#/client/shared/helpers/owner-display.helper";
import {
	formatPetSexLabel,
	formatPetStatusLabel,
	formatPetStatusShortLabel,
	formatReproductiveStatusLabel,
	formatSpeciesDisplayLabel,
	formatTemperamentGuidance,
	formatTemperamentLabel,
} from "#/client/shared/helpers/pet-display.helper";
import type { PetDetailResponse } from "#/shared/schemas/pets/pet-responses.schema";

export function buildPetGeneralInfoLabels(pet: PetDetailResponse) {
	const isDeceased = pet.status === "DECEASED";
	const isLost = pet.status === "LOST";
	const hasTemperamentCaution = pet.temperament !== "DOCILE";
	const isHighTemperamentRisk =
		pet.temperament === "AGGRESSIVE" || pet.temperament === "NEEDS_MUZZLE";

	const ageLabel = pet.dateOfBirth
		? formatPetAge(pet.dateOfBirth, pet.isEstimatedDateOfBirth, "ไม่ทราบอายุ")
		: "ไม่ทราบอายุ";

	const formattedDobLabel = pet.dateOfBirth
		? formatThaiLongDate(pet.dateOfBirth, "ไม่ทราบวันเกิด")
		: "ไม่ทราบวันเกิด";

	const formattedMicrochip = pet.microchipNumber
		? formatMicrochipNumber(pet.microchipNumber)
		: null;

	const initialWeightLabel =
		pet.registrationWeightKg !== null
			? `${pet.registrationWeightKg.toLocaleString("th-TH", {
					minimumFractionDigits: 1,
					maximumFractionDigits: 3,
				})} กก.`
			: "—";

	const currentWeightLabel =
		pet.latestWeightKg !== null
			? `${pet.latestWeightKg} kg`
			: pet.registrationWeightKg !== null
				? `${pet.registrationWeightKg} kg`
				: "ไม่ระบุน้ำหนัก";

	const ownerDisplayName = getOwnerDisplayName({
		ownerType: pet.owner.ownerType,
		prefix: pet.owner.prefix,
		firstName: pet.owner.firstName,
		lastName: pet.owner.lastName,
	});

	const ownerFullAddress = pet.owner.residentialAddress
		? formatFullAddress(pet.owner.residentialAddress)
		: null;

	return {
		isDeceased,
		isLost,
		hasTemperamentCaution,
		isHighTemperamentRisk,
		sexLabel: formatPetSexLabel(pet.sex),
		reproductiveLabel: formatReproductiveStatusLabel(pet.reproductiveStatus),
		speciesDisplayLabel: formatSpeciesDisplayLabel(pet.speciesCode),
		breedDisplayLabel: pet.breedCode ?? "ไม่ระบุ",
		statusLabel: formatPetStatusLabel(pet.status),
		statusShortLabel: formatPetStatusShortLabel(pet.status),
		temperamentLabel: formatTemperamentLabel(pet.temperament),
		temperamentGuidance: formatTemperamentGuidance(pet.temperament),
		ageLabel,
		formattedDobLabel,
		formattedMicrochip,
		initialWeightLabel,
		currentWeightLabel,
		formattedCreatedAt: formatThaiLongDate(pet.createdAt, "—"),
		formattedUpdatedAt: formatThaiLongDate(pet.updatedAt, "—"),
		ownerDisplayName,
		ownerTypeLabel: OWNER_TYPE_LABEL_MAP[pet.owner.ownerType],
		ownerPrefixLabel: PREFIX_LABEL_MAP[pet.owner.prefix],
		formattedOwnerPhone: formatPhoneNumber(pet.owner.phoneNumber),
		ownerFullAddress,
	};
}
