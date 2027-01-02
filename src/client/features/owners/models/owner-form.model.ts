import { z } from "zod";
import type { WizardStepNumber } from "#/client/shared/hooks/use-multi-step-form";
import type {
	AcquisitionChannelDto,
	OwnerGenderDto,
	OwnerIndividualPrefixDto,
	OwnerJuristicPrefixDto,
	OwnerPrefixDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners/owner-enums.schema";
import {
	acquisitionChannelSchema,
	ownerGenderSchema,
	ownerIndividualPrefixSchema,
	ownerJuristicPrefixSchema,
	ownerPrefixSchema,
	ownerTypeSchema,
} from "#/shared/schemas/owners/owner-enums.schema";

export type DefaultAddressType = "residential" | "billing";

export interface OwnerFormValues extends Record<string, unknown> {
	ownerType: OwnerTypeDto;
	prefix: OwnerPrefixDto;
	firstName: string;
	lastName: string;
	taxId: string;
	dateOfBirth: string;
	gender: OwnerGenderDto | null;
	phoneNumber: string;
	lineId: string;
	email: string;
	residentialAddressLine: string;
	residentialSubdistrict: string;
	residentialDistrict: string;
	residentialProvince: string;
	residentialPostalCode: string;
	hasBillingAddress: boolean;
	billingAddressLine: string;
	billingSubdistrict: string;
	billingDistrict: string;
	billingProvince: string;
	billingPostalCode: string;
	defaultAddressType: DefaultAddressType;
	acquisitionChannel: AcquisitionChannelDto;
	privacyPolicy: boolean;
	appointment: boolean;
}

export const INDIVIDUAL_PREFIX_SELECT_ITEMS: readonly {
	value: OwnerIndividualPrefixDto;
	label: string;
}[] = [
	{ value: "MR", label: "นาย" },
	{ value: "MRS", label: "นาง" },
	{ value: "MS", label: "นางสาว" },
] as const;

export const JURISTIC_PREFIX_SELECT_ITEMS: readonly {
	value: OwnerJuristicPrefixDto;
	label: string;
}[] = [
	{ value: "COMMERCIAL", label: "บริษัท / ห้างหุ้นส่วน" },
	{ value: "NON_PROFIT", label: "มูลนิธิ / สมาคม" },
	{ value: "OTHER", label: "นิติบุคคลอื่น ๆ" },
] as const;

export const ACQUISITION_CHANNEL_SELECT_ITEMS: readonly {
	value: AcquisitionChannelDto;
	label: string;
}[] = [
	{ value: "WALK_IN", label: "มาที่คลินิกโดยตรง (Walk-in)" },
	{ value: "LINE_OA", label: "LINE Official Account" },
	{ value: "WEB_PORTAL", label: "เว็บไซต์ / พอร์ทัลคลินิก" },
	{ value: "REFERRAL", label: "เพื่อนหรือคนรู้จักแนะนำ" },
	{ value: "SOCIAL_MEDIA", label: "โซเชียลมีเดีย (Facebook / Instagram)" },
	{ value: "CAMPAIGN", label: "แคมเปญ / โฆษณา" },
] as const;

const INDIVIDUAL_PREFIX_SET = new Set<string>(
	ownerIndividualPrefixSchema.options,
);
const JURISTIC_PREFIX_SET = new Set<string>(ownerJuristicPrefixSchema.options);

const TAX_ID_REGEX = /^[0-9]{13}$/;
const THAI_PHONE_REGEX = /^[0-9]{9,10}$/;
const OPTIONAL_EMAIL_SCHEMA = z.email({ error: "รูปแบบอีเมลไม่ถูกต้อง" }).max(255);

export const INITIAL_OWNER_FORM_VALUES: OwnerFormValues = {
	ownerType: "INDIVIDUAL",
	prefix: "MR",
	firstName: "",
	lastName: "",
	taxId: "",
	dateOfBirth: "",
	gender: null,
	phoneNumber: "",
	lineId: "",
	email: "",
	residentialAddressLine: "",
	residentialSubdistrict: "",
	residentialDistrict: "",
	residentialProvince: "",
	residentialPostalCode: "",
	hasBillingAddress: false,
	billingAddressLine: "",
	billingSubdistrict: "",
	billingDistrict: "",
	billingProvince: "",
	billingPostalCode: "",
	defaultAddressType: "residential",
	acquisitionChannel: "WALK_IN",
	privacyPolicy: true,
	appointment: true,
};

export interface OwnerAddressGroupValues {
	addressLine: string;
	subdistrict: string;
	district: string;
	province: string;
	postalCode: string;
}

export function hasAnyAddressValue(values: OwnerAddressGroupValues): boolean {
	return (
		values.addressLine.trim().length > 0 ||
		values.subdistrict.trim().length > 0 ||
		values.district.trim().length > 0 ||
		values.province.trim().length > 0 ||
		values.postalCode.trim().length > 0
	);
}

function requireNonEmptyField(
	value: string,
	max: number,
	path: keyof OwnerFormValues,
	emptyMessage: string,
	maxMessage: string,
	ctx: z.RefinementCtx,
): void {
	const trimmed = value.trim();
	if (trimmed.length === 0) {
		ctx.addIssue({
			code: "custom",
			message: emptyMessage,
			path: [path],
		});
		return;
	}
	if (trimmed.length > max) {
		ctx.addIssue({
			code: "custom",
			message: maxMessage,
			path: [path],
		});
	}
}

function validateAddressSection(
	prefix: "residential" | "billing",
	values: {
		addressLine: string;
		subdistrict: string;
		district: string;
		province: string;
		postalCode: string;
	},
	ctx: z.RefinementCtx,
): void {
	const suffix = prefix === "billing" ? "ของที่อยู่ออกใบเสร็จ" : "";
	const lineLabel = prefix === "billing" ? "ที่อยู่สำหรับออกใบเสร็จ" : "ที่อยู่ปัจจุบัน";
	const lineMaxPrefix = prefix === "billing" ? "ที่อยู่ออกใบเสร็จ" : "ที่อยู่";

	requireNonEmptyField(
		values.addressLine,
		255,
		`${prefix}AddressLine`,
		`กรุณากรอกรายละเอียด${lineLabel}`,
		`${lineMaxPrefix}ต้องไม่เกิน 255 ตัวอักษร`,
		ctx,
	);
	requireNonEmptyField(
		values.subdistrict,
		100,
		`${prefix}Subdistrict`,
		`กรุณาระบุแขวง / ตำบล${suffix}`,
		"แขวง / ตำบลต้องไม่เกิน 100 ตัวอักษร",
		ctx,
	);
	requireNonEmptyField(
		values.district,
		100,
		`${prefix}District`,
		`กรุณาระบุเขต / อำเภอ${suffix}`,
		"เขต / อำเภอต้องไม่เกิน 100 ตัวอักษร",
		ctx,
	);
	requireNonEmptyField(
		values.province,
		100,
		`${prefix}Province`,
		`กรุณาระบุจังหวัด${suffix}`,
		"จังหวัดต้องไม่เกิน 100 ตัวอักษร",
		ctx,
	);
	requireNonEmptyField(
		values.postalCode,
		10,
		`${prefix}PostalCode`,
		`กรุณากรอกรหัสไปรษณีย์${suffix}`,
		"รหัสไปรษณีย์ต้องไม่เกิน 10 ตัวอักษร",
		ctx,
	);
}

function validateStep1Rules(
	data: Pick<
		OwnerFormValues,
		| "ownerType"
		| "prefix"
		| "firstName"
		| "lastName"
		| "taxId"
		| "phoneNumber"
		| "lineId"
		| "email"
		| "privacyPolicy"
	>,
	ctx: z.RefinementCtx,
): void {
	requireNonEmptyField(
		data.firstName,
		255,
		"firstName",
		data.ownerType === "JURISTIC"
			? "กรุณากรอกชื่อองค์กร / นิติบุคคล"
			: "กรุณากรอกชื่อจริง",
		"ชื่อต้องไม่เกิน 255 ตัวอักษร",
		ctx,
	);

	if (data.ownerType === "JURISTIC" && !TAX_ID_REGEX.test(data.taxId.trim())) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกเลขประจำตัวผู้เสียภาษีนิติบุคคล 13 หลักให้ครบถ้วน",
			path: ["taxId"],
		});
	}

	if (!THAI_PHONE_REGEX.test(data.phoneNumber.trim())) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง",
			path: ["phoneNumber"],
		});
	}

	if (data.lineId.trim().length > 100) {
		ctx.addIssue({
			code: "custom",
			message: "LINE ID ต้องไม่เกิน 100 ตัวอักษร",
			path: ["lineId"],
		});
	}

	const trimmedEmail = data.email.trim();
	if (
		trimmedEmail.length > 0 &&
		!OPTIONAL_EMAIL_SCHEMA.safeParse(trimmedEmail).success
	) {
		ctx.addIssue({
			code: "custom",
			message: "รูปแบบอีเมลไม่ถูกต้อง",
			path: ["email"],
		});
	}

	if (!data.privacyPolicy) {
		ctx.addIssue({
			code: "custom",
			message: "ต้องยอมรับนโยบายความเป็นส่วนตัวก่อนบันทึกข้อมูล",
			path: ["privacyPolicy"],
		});
	}

	if (data.ownerType === "INDIVIDUAL") {
		if (!INDIVIDUAL_PREFIX_SET.has(data.prefix)) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาเลือกคำนำหน้าชื่อสำหรับบุคคลธรรมดา",
				path: ["prefix"],
			});
		}
		requireNonEmptyField(
			data.lastName,
			100,
			"lastName",
			"กรุณากรอกนามสกุล",
			"นามสกุลต้องไม่เกิน 100 ตัวอักษร",
			ctx,
		);
		return;
	}

	if (!JURISTIC_PREFIX_SET.has(data.prefix)) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณาเลือกประเภทองค์กร / คำนำหน้านิติบุคคล",
			path: ["prefix"],
		});
	}
}

function validateStep2Rules(
	data: Pick<
		OwnerFormValues,
		| "ownerType"
		| "taxId"
		| "residentialAddressLine"
		| "residentialSubdistrict"
		| "residentialDistrict"
		| "residentialProvince"
		| "residentialPostalCode"
		| "hasBillingAddress"
		| "billingAddressLine"
		| "billingSubdistrict"
		| "billingDistrict"
		| "billingProvince"
		| "billingPostalCode"
	>,
	ctx: z.RefinementCtx,
): void {
	const trimmedTaxId = data.taxId.trim();
	if (data.ownerType === "JURISTIC") {
		if (!TAX_ID_REGEX.test(trimmedTaxId)) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกเลขประจำตัวผู้เสียภาษีนิติบุคคล 13 หลักให้ครบถ้วน",
				path: ["taxId"],
			});
		}
	} else if (trimmedTaxId.length > 0 && !TAX_ID_REGEX.test(trimmedTaxId)) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกเลขประจำตัวผู้เสียภาษี / บัตรประชาชน 13 หลักให้ครบถ้วน",
			path: ["taxId"],
		});
	}

	const residentialValues: OwnerAddressGroupValues = {
		addressLine: data.residentialAddressLine,
		subdistrict: data.residentialSubdistrict,
		district: data.residentialDistrict,
		province: data.residentialProvince,
		postalCode: data.residentialPostalCode,
	};
	if (hasAnyAddressValue(residentialValues)) {
		validateAddressSection("residential", residentialValues, ctx);
	}

	if (data.hasBillingAddress) {
		const billingValues: OwnerAddressGroupValues = {
			addressLine: data.billingAddressLine,
			subdistrict: data.billingSubdistrict,
			district: data.billingDistrict,
			province: data.billingProvince,
			postalCode: data.billingPostalCode,
		};
		if (hasAnyAddressValue(billingValues)) {
			validateAddressSection("billing", billingValues, ctx);
		}
	}
}

const step1Shape = {
	ownerType: ownerTypeSchema,
	prefix: ownerPrefixSchema,
	firstName: z.string(),
	lastName: z.string(),
	taxId: z.string(),
	dateOfBirth: z.string(),
	gender: ownerGenderSchema.nullable(),
	phoneNumber: z.string(),
	lineId: z.string(),
	email: z.string(),
	acquisitionChannel: acquisitionChannelSchema,
	privacyPolicy: z.boolean(),
	appointment: z.boolean(),
};

const step2Shape = {
	ownerType: ownerTypeSchema,
	taxId: z.string(),
	residentialAddressLine: z.string(),
	residentialSubdistrict: z.string(),
	residentialDistrict: z.string(),
	residentialProvince: z.string(),
	residentialPostalCode: z.string(),
	hasBillingAddress: z.boolean(),
	billingAddressLine: z.string(),
	billingSubdistrict: z.string(),
	billingDistrict: z.string(),
	billingProvince: z.string(),
	billingPostalCode: z.string(),
	defaultAddressType: z.enum(["residential", "billing"]),
};

export const ownerStep1FormSchema = z
	.object(step1Shape)
	.superRefine(validateStep1Rules);

export const ownerStep2FormSchema = z
	.object(step2Shape)
	.superRefine(validateStep2Rules);

export const ownerFormFullSchema: z.ZodType<OwnerFormValues> = z
	.object({
		...step1Shape,
		...step2Shape,
	})
	.superRefine((data, ctx) => {
		validateStep1Rules(data, ctx);
		validateStep2Rules(data, ctx);
	});

export const OWNER_STEP_SCHEMAS = {
	1: ownerStep1FormSchema,
	2: ownerStep2FormSchema,
} as const;

const OWNER_STEP_1_ONLY_FIELDS = new Set<string>(
	Object.keys(step1Shape).filter((key) => key !== "taxId"),
);

export function resolveOwnerFieldStep(
	fieldKey: string,
	ownerType: OwnerTypeDto = "INDIVIDUAL",
): WizardStepNumber {
	if (fieldKey === "taxId") {
		return ownerType === "JURISTIC" ? 1 : 2;
	}
	if (OWNER_STEP_1_ONLY_FIELDS.has(fieldKey)) return 1;
	return 2;
}
