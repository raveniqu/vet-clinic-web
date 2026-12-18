import { z } from "zod";
import {
	CLINIC_ADDRESS_LINE_MAX_LENGTH,
	CLINIC_ADDRESS_PART_MAX_LENGTH,
	CLINIC_DEFAULT_VAT_RATE,
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_LINE_OA_ID_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
	CLINIC_PHONE_NUMBER_MAX_LENGTH,
	CLINIC_PHONE_PATTERN,
	CLINIC_POSTAL_CODE_MAX_LENGTH,
	CLINIC_POSTAL_CODE_PATTERN,
	CLINIC_TAX_ID_MAX_LENGTH,
	CLINIC_TAX_ID_PATTERN,
} from "#/shared/schemas/core/core-enums.schema";

export type ClinicProfileFormValues = {
	clinicName: string;
	licenseNumber: string;
	taxId: string;
	isVatRegistered: boolean;
	defaultVatRate: string;
	phoneNumber: string;
	lineOaId: string;
	addressLine: string;
	subdistrict: string;
	district: string;
	province: string;
	postalCode: string;
};

export const INITIAL_CLINIC_PROFILE_FORM_VALUES: ClinicProfileFormValues = {
	clinicName: "",
	licenseNumber: "",
	taxId: "",
	isVatRegistered: false,
	defaultVatRate: CLINIC_DEFAULT_VAT_RATE.toFixed(2),
	phoneNumber: "",
	lineOaId: "",
	addressLine: "",
	subdistrict: "",
	district: "",
	province: "",
	postalCode: "",
};

const VAT_RATE_DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

export const clinicProfileFormSchema: z.ZodType<ClinicProfileFormValues> = z
	.object({
		clinicName: z.string(),
		licenseNumber: z.string(),
		taxId: z.string(),
		isVatRegistered: z.boolean(),
		defaultVatRate: z.string(),
		phoneNumber: z.string(),
		lineOaId: z.string(),
		addressLine: z.string(),
		subdistrict: z.string(),
		district: z.string(),
		province: z.string(),
		postalCode: z.string(),
	})
	.superRefine((values, ctx) => {
		const trimmedClinicName = values.clinicName.trim();
		if (trimmedClinicName.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกชื่อคลินิก",
				path: ["clinicName"],
			});
		} else if (trimmedClinicName.length > CLINIC_NAME_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `ชื่อคลินิกต้องไม่เกิน ${CLINIC_NAME_MAX_LENGTH} ตัวอักษร`,
				path: ["clinicName"],
			});
		}

		if (values.licenseNumber.trim().length > CLINIC_LICENSE_NUMBER_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `เลขที่ใบอนุญาตต้องไม่เกิน ${CLINIC_LICENSE_NUMBER_MAX_LENGTH} ตัวอักษร`,
				path: ["licenseNumber"],
			});
		}

		const trimmedTaxId = values.taxId.trim();
		if (trimmedTaxId.length > CLINIC_TAX_ID_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `เลขประจำตัวผู้เสียภาษีต้องไม่เกิน ${CLINIC_TAX_ID_MAX_LENGTH} ตัวอักษร`,
				path: ["taxId"],
			});
		} else if (
			trimmedTaxId.length > 0 &&
			!CLINIC_TAX_ID_PATTERN.test(trimmedTaxId)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกเลขประจำตัวผู้เสียภาษี 13 หลักให้ครบถ้วน",
				path: ["taxId"],
			});
		}

		if (values.isVatRegistered) {
			const trimmedVatRate = values.defaultVatRate.trim();
			if (trimmedVatRate.length === 0) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณากรอกอัตราภาษีเริ่มต้น (%)",
					path: ["defaultVatRate"],
				});
			} else if (!VAT_RATE_DECIMAL_PATTERN.test(trimmedVatRate)) {
				ctx.addIssue({
					code: "custom",
					message: "กรุณากรอกอัตราภาษีเป็นตัวเลข (ทศนิยมไม่เกิน 2 ตำแหน่ง)",
					path: ["defaultVatRate"],
				});
			} else {
				const parsedRate = Number(trimmedVatRate);
				if (
					!Number.isFinite(parsedRate) ||
					parsedRate < 0 ||
					parsedRate > 100
				) {
					ctx.addIssue({
						code: "custom",
						message: "อัตราภาษีเริ่มต้นต้องอยู่ระหว่าง 0% ถึง 100%",
						path: ["defaultVatRate"],
					});
				}
			}
		}

		const trimmedPhone = values.phoneNumber.trim();
		if (trimmedPhone.length > CLINIC_PHONE_NUMBER_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `หมายเลขโทรศัพท์ต้องไม่เกิน ${CLINIC_PHONE_NUMBER_MAX_LENGTH} ตัวอักษร`,
				path: ["phoneNumber"],
			});
		} else if (
			trimmedPhone.length > 0 &&
			!CLINIC_PHONE_PATTERN.test(trimmedPhone)
		) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกหมายเลขโทรศัพท์ 9-10 หลักให้ถูกต้อง",
				path: ["phoneNumber"],
			});
		}

		if (values.lineOaId.trim().length > CLINIC_LINE_OA_ID_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `LINE OA ID ต้องไม่เกิน ${CLINIC_LINE_OA_ID_MAX_LENGTH} ตัวอักษร`,
				path: ["lineOaId"],
			});
		}

		if (values.addressLine.trim().length > CLINIC_ADDRESS_LINE_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `ที่อยู่ต้องไม่เกิน ${CLINIC_ADDRESS_LINE_MAX_LENGTH} ตัวอักษร`,
				path: ["addressLine"],
			});
		}

		if (values.subdistrict.trim().length > CLINIC_ADDRESS_PART_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `ตำบล / แขวงต้องไม่เกิน ${CLINIC_ADDRESS_PART_MAX_LENGTH} ตัวอักษร`,
				path: ["subdistrict"],
			});
		}

		if (values.district.trim().length > CLINIC_ADDRESS_PART_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `อำเภอ / เขตต้องไม่เกิน ${CLINIC_ADDRESS_PART_MAX_LENGTH} ตัวอักษร`,
				path: ["district"],
			});
		}

		if (values.province.trim().length > CLINIC_ADDRESS_PART_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `จังหวัดต้องไม่เกิน ${CLINIC_ADDRESS_PART_MAX_LENGTH} ตัวอักษร`,
				path: ["province"],
			});
		}

		const trimmedPostalCode = values.postalCode.trim();
		if (trimmedPostalCode.length > CLINIC_POSTAL_CODE_MAX_LENGTH) {
			ctx.addIssue({
				code: "custom",
				message: `รหัสไปรษณีย์ต้องไม่เกิน ${CLINIC_POSTAL_CODE_MAX_LENGTH} ตัวอักษร`,
				path: ["postalCode"],
			});
		} else if (
			trimmedPostalCode.length > 0 &&
			!CLINIC_POSTAL_CODE_PATTERN.test(trimmedPostalCode)
		) {
			ctx.addIssue({
				code: "custom",
				message: "รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก",
				path: ["postalCode"],
			});
		}
	});
