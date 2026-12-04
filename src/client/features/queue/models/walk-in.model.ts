import { formatPetAge } from "#/client/shared/helpers/formatters";
import type {
	AcquisitionChannelDto,
	OwnerGenderDto,
	OwnerPrefixDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners.schema";
import { getTodayBangkokIsoDate } from "#/shared/schemas/owners.schema";
import { getSpeciesDefaultLabel } from "./queue.helpers";
import type {
	NewQueueOwnerDraft,
	NewQueuePetDraft,
	PetReproductiveStatus,
	PetSex,
	PetSpeciesGroup,
	PetStatus,
	PetTemperament,
	QueueClinicalSafetySummary,
	QueueEntryItem,
	QueueOwnerRecord,
	QueuePetRecord,
	QueuePriorityLevel,
	RegistrationCompleteness,
	TodayAppointmentItem,
} from "./queue.model";

export type WalkInClientModalMode = "NEW_CLIENT" | "ADD_PET_FOR_OWNER";

export type WalkInClientModalStep = 1 | 2;

export type WalkInDiscardTarget = "CLOSE_SHEET" | "CLOSE_CLIENT_MODAL" | null;

export type WalkInPetAvailability =
	| "AVAILABLE"
	| "HAS_APPOINTMENT"
	| "IN_QUEUE"
	| "UNAVAILABLE";

export type WalkInCard2LockReason =
	| "NO_PET"
	| "HAS_APPOINTMENT"
	| "IN_QUEUE"
	| "UNAVAILABLE"
	| null;

export interface WalkInPetSearchResultItem {
	pet: QueuePetRecord;
	owner: QueueOwnerRecord;
	availability: WalkInPetAvailability;
	badgeLabel: string | null;
	badgeTone: "warning" | "info" | "negative" | "ghost" | null;
	activeQueue: QueueEntryItem | null;
	pendingAppointment: TodayAppointmentItem | null;
	temperamentCautionLabel: string | null;
	isDisabledInCombobox: boolean;
}

export interface WalkInOwnerSearchResultItem {
	owner: QueueOwnerRecord;
	petCount: number;
	petNamesPreview: string;
}

export type WalkInLookupOption =
	| {
			kind: "PET";
			key: string;
			label: string;
			petResult: WalkInPetSearchResultItem;
	  }
	| {
			kind: "ADD_PET_FOR_OWNER";
			key: string;
			label: string;
			ownerResult: WalkInOwnerSearchResultItem;
	  };

export type WalkInLookupGroup = {
	value: string;
	label: string;
	items: readonly WalkInLookupOption[];
};

export interface WalkInRegistrationValues {
	ownerType: OwnerTypeDto;
	prefix: OwnerPrefixDto;
	firstName: string;
	lastName: string;
	phoneNumber: string;
	taxId: string;
	ownerDateOfBirth: string;
	gender: OwnerGenderDto;
	acquisitionChannel: AcquisitionChannelDto;
	residentialAddressLine: string;
	residentialSubdistrict: string;
	residentialDistrict: string;
	residentialProvince: string;
	residentialPostalCode: string;
	privacyPolicy: boolean;
	appointmentConsent: boolean;
	petName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	sex: PetSex;
	reproductiveStatus: PetReproductiveStatus;
	petDateOfBirth: string;
	color: string;
	initialWeightKg: string;
	temperament: PetTemperament;
	microchipNumber: string;
	initialAllergies: string;
	initialConditions: string;
}

export type WalkInRegistrationErrors = Partial<
	Record<keyof WalkInRegistrationValues, string>
>;

export interface WalkInQueueValues {
	priorityLevel: QueuePriorityLevel;
	callImmediately: boolean;
	visitReason: string;
	veterinarianId: string;
	notes: string;
}

export interface WalkInQueueErrors {
	selectedPet?: string;
	visitReason?: string;
}

export interface WalkInSelectedPetSummary {
	petId: number;
	petCode: string;
	petName: string;
	speciesName: string;
	speciesGroup: PetSpeciesGroup;
	breedName: string;
	status: PetStatus;
	ageLabel: string;
	sex: PetSex;
	reproductiveStatus: PetReproductiveStatus;
	temperament: PetTemperament;
	clinicalSafety: QueueClinicalSafetySummary;
	registrationCompleteness: RegistrationCompleteness;
	ownerId: number;
	ownerCode: string;
	ownerName: string;
	ownerContact: string;
}

export const WALK_IN_SPECIES_OPTIONS: readonly {
	value: PetSpeciesGroup;
	label: string;
}[] = [
	{ value: "CANINE", label: "สุนัข" },
	{ value: "FELINE", label: "แมว" },
	{ value: "RABBIT", label: "กระต่าย" },
	{ value: "HAMSTER", label: "แฮมสเตอร์" },
	{ value: "AVIAN", label: "นก" },
	{ value: "SNAKE", label: "งู" },
	{ value: "TURTLE", label: "เต่า" },
	{ value: "EXOTIC", label: "สัตว์พิเศษอื่น ๆ" },
];

export const WALK_IN_BREED_PRESETS_BY_SPECIES: Record<
	PetSpeciesGroup,
	readonly string[]
> = {
	CANINE: [
		"พันธุ์ผสม",
		"ไม่ระบุ",
		"ไทยหลังอาน",
		"บีเกิ้ล",
		"โกลเด้น รีทรีฟเวอร์",
		"ลาบราดอร์ รีทรีฟเวอร์",
		"พุดเดิ้ล",
		"ชิวาวา",
		"ปอมเมอเรเนียน",
		"ชิสุ",
		"เวลช์ คอร์กี้",
		"เฟรนช์ บูลด็อก",
		"ชิบะ อินุ",
	],
	FELINE: [
		"พันธุ์ผสม / แมวไทยขนสั้น",
		"ไม่ระบุ",
		"บริติช ชอร์ตแฮร์",
		"เปอร์เซีย",
		"สก็อตติช โฟลด์",
		"อเมริกัน ชอร์ตแฮร์",
		"วิเชียรมาศ",
		"เมนคูน",
		"สฟิงซ์",
	],
	RABBIT: ["พันธุ์ผสม", "ไม่ระบุ", "ฮอลแลนด์ ลอป", "เนเธอร์แลนด์ ดวอร์ฟ", "มินิเร็กซ์"],
	HAMSTER: ["ไม่ระบุ", "วินเทอร์ไวท์", "ซีเรียนแฮมสเตอร์", "โรโบรอฟสกี้"],
	AVIAN: ["ไม่ระบุ", "ค็อกคาเทล", "หงส์หยก", "ซันคอนัวร์", "เลิฟเบิร์ด"],
	SNAKE: ["ไม่ระบุ", "งูคอร์นสเน็ก", "งูบอลไพธอน"],
	TURTLE: ["ไม่ระบุ", "เต่าญี่ปุ่น (แก้มแดง)", "เต่าซูคาต้า"],
	EXOTIC: ["ไม่ระบุ", "ชูการ์ไกลเดอร์", "เม่นแคระ", "แกสบี้"],
};

export const WALK_IN_INDIVIDUAL_PREFIX_OPTIONS: readonly {
	value: OwnerPrefixDto;
	label: string;
}[] = [
	{ value: "MR", label: "นาย" },
	{ value: "MRS", label: "นาง" },
	{ value: "MS", label: "นางสาว" },
];

export const WALK_IN_JURISTIC_PREFIX_OPTIONS: readonly {
	value: OwnerPrefixDto;
	label: string;
}[] = [
	{ value: "COMMERCIAL", label: "บริษัท / ห้างหุ้นส่วน" },
	{ value: "NON_PROFIT", label: "มูลนิธิ / สมาคม" },
	{ value: "OTHER", label: "นิติบุคคลอื่น ๆ" },
];

export const WALK_IN_GENDER_OPTIONS: readonly {
	value: OwnerGenderDto;
	label: string;
}[] = [
	{ value: "MALE", label: "ชาย" },
	{ value: "FEMALE", label: "หญิง" },
	{ value: "OTHER", label: "อื่น ๆ" },
];

export const WALK_IN_ACQUISITION_OPTIONS: readonly {
	value: AcquisitionChannelDto;
	label: string;
}[] = [
	{ value: "WALK_IN", label: "มาที่คลินิกโดยตรง (Walk-in)" },
	{ value: "LINE_OA", label: "LINE Official Account" },
	{ value: "WEB_PORTAL", label: "เว็บไซต์ / พอร์ทัลคลินิก" },
	{ value: "REFERRAL", label: "เพื่อนหรือคนรู้จักแนะนำ" },
	{ value: "SOCIAL_MEDIA", label: "โซเชียลมีเดีย (Facebook / Instagram)" },
	{ value: "CAMPAIGN", label: "แคมเปญ / โฆษณา" },
];

export const INITIAL_WALK_IN_REGISTRATION_VALUES: WalkInRegistrationValues = {
	ownerType: "INDIVIDUAL",
	prefix: "MR",
	firstName: "",
	lastName: "",
	phoneNumber: "",
	taxId: "",
	ownerDateOfBirth: "",
	gender: "OTHER",
	acquisitionChannel: "WALK_IN",
	residentialAddressLine: "",
	residentialSubdistrict: "",
	residentialDistrict: "",
	residentialProvince: "",
	residentialPostalCode: "",
	privacyPolicy: true,
	appointmentConsent: false,
	petName: "",
	speciesGroup: "CANINE",
	breedName: "พันธุ์ผสม",
	sex: "UNKNOWN",
	reproductiveStatus: "UNKNOWN",
	petDateOfBirth: "",
	color: "",
	initialWeightKg: "",
	temperament: "DOCILE",
	microchipNumber: "",
	initialAllergies: "",
	initialConditions: "",
};

export const INITIAL_WALK_IN_QUEUE_VALUES: WalkInQueueValues = {
	priorityLevel: "NORMAL",
	callImmediately: false,
	visitReason: "",
	veterinarianId: "UNASSIGNED",
	notes: "",
};

export function extractPrefillFromSearchQuery(
	query: string,
): Partial<WalkInRegistrationValues> {
	const trimmed = query.trim();
	if (!trimmed) return {};

	if (/^(PET|OWN)-/i.test(trimmed)) {
		return {};
	}

	const strippedPhone = trimmed.replace(/[\s-]/g, "");
	if (/^\d{3,}$/.test(strippedPhone)) {
		return { phoneNumber: strippedPhone.slice(0, 10) };
	}

	const titleMatch = /^(นาย|นางสาว|นาง|คุณ)\s*(.+)$/.exec(trimmed);
	if (titleMatch?.[2]) {
		const parts = titleMatch[2].trim().split(/\s+/);
		const prefix: OwnerPrefixDto =
			titleMatch[1] === "นาง"
				? "MRS"
				: titleMatch[1] === "นางสาว"
					? "MS"
					: "MR";
		return {
			prefix,
			firstName: parts[0] ?? "",
			lastName: parts.slice(1).join(" "),
		};
	}

	return { petName: trimmed };
}

export function formatWalkInOwnerDisplayName(
	prefix: OwnerPrefixDto,
	ownerType: OwnerTypeDto,
	firstName: string,
	lastName: string,
): string {
	const cleanFirst = firstName.trim();
	const cleanLast = lastName.trim();
	if (ownerType === "JURISTIC") {
		return cleanFirst;
	}
	const prefixLabel =
		prefix === "MR" ? "นาย" : prefix === "MRS" ? "นาง" : "นางสาว";
	return [prefixLabel + cleanFirst, cleanLast].filter(Boolean).join(" ");
}

function splitCommaOrLineList(raw: string): string[] {
	return raw
		.split(/[,\n]+/)
		.map((item) => item.trim())
		.filter((item) => item.length > 0);
}

export function buildOwnerDraftFromRegistration(
	values: WalkInRegistrationValues,
	isEmergencyFastTrack: boolean,
): NewQueueOwnerDraft {
	const isJuristic = values.ownerType === "JURISTIC";
	const cleanFirst = values.firstName.trim();
	const cleanLast = isJuristic ? null : values.lastName.trim() || null;
	const completeness: RegistrationCompleteness = isEmergencyFastTrack
		? "EMERGENCY_MINIMAL"
		: "COMPLETE";

	return {
		ownerType: isEmergencyFastTrack ? "INDIVIDUAL" : values.ownerType,
		prefix: isEmergencyFastTrack ? "MR" : values.prefix,
		firstName: cleanFirst,
		lastName: cleanLast,
		displayName: formatWalkInOwnerDisplayName(
			isEmergencyFastTrack ? "MR" : values.prefix,
			isEmergencyFastTrack ? "INDIVIDUAL" : values.ownerType,
			cleanFirst,
			cleanLast ?? "",
		),
		phoneNumber: values.phoneNumber.replace(/\D/g, ""),
		taxId: isEmergencyFastTrack ? null : values.taxId.replace(/\D/g, ""),
		dateOfBirth:
			isEmergencyFastTrack || isJuristic
				? null
				: values.ownerDateOfBirth.trim() || null,
		gender: isEmergencyFastTrack || isJuristic ? null : values.gender,
		lineId: null,
		email: null,
		acquisitionChannel: values.acquisitionChannel,
		residentialAddress: isEmergencyFastTrack
			? null
			: {
					isDefault: true,
					addressLine: values.residentialAddressLine.trim(),
					subdistrict: values.residentialSubdistrict.trim(),
					district: values.residentialDistrict.trim(),
					province: values.residentialProvince.trim(),
					postalCode: values.residentialPostalCode.trim(),
				},
		consents: {
			privacyPolicy: isEmergencyFastTrack ? false : values.privacyPolicy,
			appointment: isEmergencyFastTrack ? false : values.appointmentConsent,
		},
		registrationCompleteness: completeness,
	};
}

export function buildPetDraftFromRegistration(
	values: WalkInRegistrationValues,
	isEmergencyFastTrack: boolean,
): NewQueuePetDraft {
	const allergies = splitCommaOrLineList(values.initialAllergies);
	const conditions = splitCommaOrLineList(values.initialConditions);
	const weightNum = values.initialWeightKg.trim()
		? Number.parseFloat(values.initialWeightKg.trim())
		: null;
	const dob = values.petDateOfBirth.trim() || null;
	const ageLabel = dob ? formatPetAge(dob, false, "ไม่ระบุอายุ") : "ไม่ระบุอายุ";
	const completeness: RegistrationCompleteness = isEmergencyFastTrack
		? "EMERGENCY_MINIMAL"
		: "COMPLETE";

	return {
		petName: values.petName.trim(),
		speciesName: getSpeciesDefaultLabel(values.speciesGroup),
		speciesGroup: values.speciesGroup,
		breedName: isEmergencyFastTrack
			? "ไม่ระบุ"
			: values.breedName.trim() || "ไม่ระบุ",
		status: "ACTIVE",
		demographics: {
			sex: isEmergencyFastTrack ? "UNKNOWN" : values.sex,
			reproductiveStatus: isEmergencyFastTrack
				? "UNKNOWN"
				: values.reproductiveStatus,
			ageLabel,
			dateOfBirth: dob,
			birthDateIsEstimated: false,
			color: isEmergencyFastTrack ? null : values.color.trim() || null,
			initialWeightKg:
				!isEmergencyFastTrack &&
				weightNum !== null &&
				Number.isFinite(weightNum)
					? weightNum
					: null,
			temperament: isEmergencyFastTrack ? "DOCILE" : values.temperament,
			microchipNumber: isEmergencyFastTrack
				? null
				: values.microchipNumber.trim() || null,
		},
		clinicalSafety: isEmergencyFastTrack
			? {
					allergyAssessmentStatus: "UNASSESSED",
					allergies: [],
					conditionAssessmentStatus: "UNASSESSED",
					chronicConditions: [],
					criticalAlerts: [],
				}
			: {
					allergyAssessmentStatus:
						allergies.length > 0 ? "HAS_ALLERGIES" : "UNASSESSED",
					allergies,
					conditionAssessmentStatus:
						conditions.length > 0 ? "HAS_CONDITIONS" : "UNASSESSED",
					chronicConditions: conditions,
					criticalAlerts: [],
				},
		registrationCompleteness: completeness,
	};
}

export function validateWalkInOwnerStep(
	isEmergencyFastTrack: boolean,
	values: WalkInRegistrationValues,
): WalkInRegistrationErrors {
	const errors: WalkInRegistrationErrors = {};
	const todayIso = getTodayBangkokIsoDate();
	const cleanPhone = values.phoneNumber.replace(/\D/g, "");

	if (values.firstName.trim().length === 0) {
		errors.firstName =
			values.ownerType === "JURISTIC" && !isEmergencyFastTrack
				? "กรุณาระบุชื่อองค์กร / นิติบุคคล"
				: "กรุณาระบุชื่อเจ้าของสัตว์หรือผู้ติดต่อ";
	}

	if (!/^[0-9]{9,10}$/.test(cleanPhone)) {
		errors.phoneNumber = "กรุณากรอกเบอร์โทรศัพท์ 9–10 หลักให้ถูกต้อง";
	}

	if (!isEmergencyFastTrack) {
		const isJuristic = values.ownerType === "JURISTIC";
		if (!isJuristic && values.lastName.trim().length === 0) {
			errors.lastName = "กรุณาระบุนามสกุล";
		}

		const cleanTaxId = values.taxId.replace(/\D/g, "");
		if (!/^[0-9]{13}$/.test(cleanTaxId)) {
			errors.taxId = "กรุณากรอกเลขประจำตัวประชาชน / ผู้เสียภาษี 13 หลักให้ครบถ้วน";
		}

		if (!isJuristic) {
			if (!values.ownerDateOfBirth.trim()) {
				errors.ownerDateOfBirth = "กรุณาเลือกวันเกิดเจ้าของสัตว์";
			} else if (values.ownerDateOfBirth > todayIso) {
				errors.ownerDateOfBirth = "วันเกิดต้องไม่เกินวันปัจจุบัน";
			}
		}

		if (values.residentialAddressLine.trim().length === 0) {
			errors.residentialAddressLine = "กรุณาระบุที่อยู่ปัจจุบัน";
		}
		if (values.residentialSubdistrict.trim().length === 0) {
			errors.residentialSubdistrict = "กรุณาเลือกแขวง / ตำบล";
		}
		if (values.residentialDistrict.trim().length === 0) {
			errors.residentialDistrict = "กรุณาเลือกเขต / อำเภอ";
		}
		if (values.residentialProvince.trim().length === 0) {
			errors.residentialProvince = "กรุณาเลือกจังหวัด";
		}
		if (!/^[0-9]{5}$/.test(values.residentialPostalCode.trim())) {
			errors.residentialPostalCode = "กรุณาระบุรหัสไปรษณีย์ 5 หลัก";
		}

		if (!values.privacyPolicy) {
			errors.privacyPolicy = "ต้องรับทราบนโยบายความเป็นส่วนตัวก่อนเปิดประวัติลูกค้าใหม่";
		}
	}

	return errors;
}

export function validateWalkInPetStep(
	isEmergencyFastTrack: boolean,
	values: WalkInRegistrationValues,
): WalkInRegistrationErrors {
	const errors: WalkInRegistrationErrors = {};
	const todayIso = getTodayBangkokIsoDate();

	if (values.petName.trim().length === 0) {
		errors.petName = "กรุณาระบุชื่อสัตว์เลี้ยง";
	}

	if (!isEmergencyFastTrack) {
		const trimmedWeight = values.initialWeightKg.trim();
		if (trimmedWeight.length > 0) {
			if (!/^\d+(\.\d{1,3})?$/.test(trimmedWeight)) {
				errors.initialWeightKg = "น้ำหนักต้องเป็นตัวเลข (ทศนิยมไม่เกิน 3 ตำแหน่ง)";
			} else {
				const parsed = Number.parseFloat(trimmedWeight);
				if (!Number.isFinite(parsed) || parsed <= 0 || parsed >= 500) {
					errors.initialWeightKg = "น้ำหนักต้องมากกว่า 0 และน้อยกว่า 500 กิโลกรัม";
				}
			}
		}

		const trimmedDob = values.petDateOfBirth.trim();
		if (trimmedDob.length > 0 && trimmedDob > todayIso) {
			errors.petDateOfBirth = "วันเกิดสัตว์เลี้ยงต้องไม่เกินวันปัจจุบัน";
		}

		const trimmedMicrochip = values.microchipNumber.trim();
		if (trimmedMicrochip.length > 0 && !/^[0-9]{15}$/.test(trimmedMicrochip)) {
			errors.microchipNumber = "หมายเลขไมโครชิปต้องเป็นตัวเลข 15 หลัก";
		}
	}

	return errors;
}

export function validateWalkInClientModal(
	mode: WalkInClientModalMode,
	isEmergencyFastTrack: boolean,
	values: WalkInRegistrationValues,
): WalkInRegistrationErrors {
	return {
		...(mode === "NEW_CLIENT"
			? validateWalkInOwnerStep(isEmergencyFastTrack, values)
			: {}),
		...validateWalkInPetStep(isEmergencyFastTrack, values),
	};
}
