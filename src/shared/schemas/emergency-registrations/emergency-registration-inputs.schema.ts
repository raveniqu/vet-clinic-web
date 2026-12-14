import { z } from "zod";
import { ownerIndividualPrefixSchema } from "#/shared/schemas/owners/owner-enums.schema";
import { PET_NAME_MAX_LENGTH } from "#/shared/schemas/pets/pet-enums.schema";
import { emergencyPhoneNumberSchema } from "./emergency-registration-enums.schema";

export const registerEmergencyInputSchema = z.object({
	prefix: ownerIndividualPrefixSchema,
	firstName: z
		.string()
		.trim()
		.min(1, "กรุณากรอกชื่อเจ้าของหรือผู้นำส่งสัตว์")
		.max(255, "ชื่อเจ้าของต้องไม่เกิน 255 ตัวอักษร"),
	phoneNumber: emergencyPhoneNumberSchema,
	petName: z
		.string()
		.trim()
		.min(1, "กรุณากรอกชื่อสัตว์เลี้ยง")
		.max(
			PET_NAME_MAX_LENGTH,
			`ชื่อสัตว์เลี้ยงต้องไม่เกิน ${PET_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	petSpeciesId: z.int().positive("กรุณาเลือกชนิดสัตว์เลี้ยง"),
});
export type RegisterEmergencyInput = z.infer<
	typeof registerEmergencyInputSchema
>;
