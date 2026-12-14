import { z } from "zod";
import { PREFIX_LABEL_MAP } from "#/client/shared/helpers/owner-display.helper";
import type { OwnerIndividualPrefixDto } from "#/shared/schemas/owners/owner-enums.schema";
import { ownerIndividualPrefixSchema } from "#/shared/schemas/owners/owner-enums.schema";
import { PET_NAME_MAX_LENGTH } from "#/shared/schemas/pets/pet-enums.schema";
import { queueVisitReasonSchema } from "#/shared/schemas/queues/queue-inputs.schema";

export type EmergencyModalMode = "standalone" | "queue";

export const emergencySpeciesQuickPickSchema = z.enum(["DOG", "CAT", "OTHER"]);
export type EmergencySpeciesQuickPick = z.infer<
	typeof emergencySpeciesQuickPickSchema
>;

export const EMERGENCY_PREFIX_OPTIONS: readonly {
	value: OwnerIndividualPrefixDto;
	label: string;
}[] = ownerIndividualPrefixSchema.options.map((prefix) => ({
	value: prefix,
	label: PREFIX_LABEL_MAP[prefix],
}));

export interface EmergencyRegistrationFormValues
	extends Record<string, unknown> {
	prefix: OwnerIndividualPrefixDto;
	firstName: string;
	phoneNumber: string;
	petName: string;
	speciesQuickPick: EmergencySpeciesQuickPick;
	petSpeciesId: string;
	verbalPrivacyAccepted: boolean;
	visitReason: string;
	veterinarianId: string;
	notes: string;
}

export const INITIAL_EMERGENCY_FORM_VALUES: EmergencyRegistrationFormValues = {
	prefix: "MR",
	firstName: "",
	phoneNumber: "",
	petName: "",
	speciesQuickPick: "DOG",
	petSpeciesId: "",
	verbalPrivacyAccepted: true,
	visitReason: "",
	veterinarianId: "UNASSIGNED",
	notes: "",
};

const emergencyFormBaseShape = {
	prefix: ownerIndividualPrefixSchema,
	firstName: z.string(),
	phoneNumber: z.string(),
	petName: z.string(),
	speciesQuickPick: emergencySpeciesQuickPickSchema,
	petSpeciesId: z.string(),
	verbalPrivacyAccepted: z.boolean(),
	visitReason: z.string(),
	veterinarianId: z.string(),
	notes: z.string(),
};

function validateEmergencyCoreFields(
	values: EmergencyRegistrationFormValues,
	ctx: z.RefinementCtx,
): void {
	const trimmedFirstName = values.firstName.trim();
	if (trimmedFirstName.length === 0) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกชื่อเจ้าของหรือผู้นำส่งสัตว์",
			path: ["firstName"],
		});
	} else if (trimmedFirstName.length > 255) {
		ctx.addIssue({
			code: "custom",
			message: "ชื่อเจ้าของต้องไม่เกิน 255 ตัวอักษร",
			path: ["firstName"],
		});
	}

	const digitsPhone = values.phoneNumber.replace(/\D/g, "");
	if (!/^[0-9]{9,10}$/.test(digitsPhone)) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง",
			path: ["phoneNumber"],
		});
	}

	const trimmedPetName = values.petName.trim();
	if (trimmedPetName.length === 0) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกชื่อสัตว์เลี้ยง",
			path: ["petName"],
		});
	} else if (trimmedPetName.length > PET_NAME_MAX_LENGTH) {
		ctx.addIssue({
			code: "custom",
			message: `ชื่อสัตว์เลี้ยงต้องไม่เกิน ${PET_NAME_MAX_LENGTH} ตัวอักษร`,
			path: ["petName"],
		});
	}

	if (!/^[1-9][0-9]*$/.test(values.petSpeciesId.trim())) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณาเลือกชนิดสัตว์เลี้ยง",
			path: ["petSpeciesId"],
		});
	}

	if (!values.verbalPrivacyAccepted) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณายืนยันการรับทราบการบันทึกข้อมูลทางวาจาสำหรับกรณีฉุกเฉิน",
			path: ["verbalPrivacyAccepted"],
		});
	}
}

export const emergencyStandaloneFormSchema = z
	.object(emergencyFormBaseShape)
	.superRefine((values, ctx) => {
		validateEmergencyCoreFields(values, ctx);
	});

export const emergencyQueueFormSchema = z
	.object(emergencyFormBaseShape)
	.superRefine((values, ctx) => {
		validateEmergencyCoreFields(values, ctx);

		const reasonResult = queueVisitReasonSchema.safeParse(values.visitReason);
		if (!reasonResult.success) {
			ctx.addIssue({
				code: "custom",
				message:
					reasonResult.error.issues[0]?.message ?? "กรุณาระบุอาการฉุกเฉินเบื้องต้น",
				path: ["visitReason"],
			});
		}

		if (values.notes.trim().length > 500) {
			ctx.addIssue({
				code: "custom",
				message: "หมายเหตุต้องไม่เกิน 500 ตัวอักษร",
				path: ["notes"],
			});
		}
	});
