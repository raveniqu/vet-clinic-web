import { useParams } from "@tanstack/react-router";
import type {
	OwnerPrefixDto,
	OwnerSummaryAddressDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners.schema";

export type PetSexDto = "MALE" | "FEMALE" | "UNKNOWN";

export type PetReproductiveStatusDto = "NEUTERED" | "INTACT" | "UNKNOWN";

export type PetTemperamentDto =
	| "DOCILE"
	| "NERVOUS"
	| "AGGRESSIVE"
	| "NEEDS_MUZZLE";

export type PetStatusDto =
	| "ACTIVE"
	| "INACTIVE"
	| "LOST"
	| "TRANSFERRED"
	| "DECEASED";

export type PetDocumentTypeDto =
	| "PEDIGREE"
	| "MICROCHIP_CERT"
	| "HEALTH_CERT"
	| "OWNERSHIP_DOC"
	| "OTHER";

export interface PetDocumentMock {
	documentId: number;
	documentType: PetDocumentTypeDto;
	title: string;
	fileName: string;
	fileSizeLabel: string;
	fileUrl: string;
	uploadedAt: string;
}

export interface PetOwnerSummaryMock {
	ownerId: number;
	ownerCode: string;
	ownerType: OwnerTypeDto;
	prefix: OwnerPrefixDto;
	firstName: string;
	lastName: string | null;
	phoneNumber: string;
	lineId: string | null;
	email: string | null;
	defaultAddress: OwnerSummaryAddressDto | null;
	consents: {
		appointment: boolean;
		media: boolean;
	};
}

export interface PetGeneralInfoMock {
	petId: number;
	petCode: string;
	petName: string;
	species: {
		speciesId: number;
		code: string;
		name: string;
		nameTh: string;
		group: "CANINE" | "FELINE" | "EXOTIC";
	};
	breed: {
		breedId: number | null;
		breedName: string;
		isCustom: boolean;
	};
	sex: PetSexDto;
	reproductiveStatus: PetReproductiveStatusDto;
	dateOfBirth: string | null;
	birthDateIsEstimated: boolean;
	color: string | null;
	initialWeightKg: number | null;
	currentWeightKg: number | null;
	microchipNumber: string | null;
	temperament: PetTemperamentDto;
	status: PetStatusDto;
	photoUrl: string | null;
	documents: readonly PetDocumentMock[];
	owner: PetOwnerSummaryMock;
	createdAt: string;
	updatedAt: string;
}

const MOCK_GENERAL_INFO_BY_PET_ID: Record<string, PetGeneralInfoMock> = {
	"1": {
		petId: 1,
		petCode: "PET-20261130-0001",
		petName: "มอคค่า",
		species: {
			speciesId: 1,
			code: "CANINE",
			name: "Dog",
			nameTh: "สุนัข",
			group: "CANINE",
		},
		breed: {
			breedId: 109,
			breedName: "บีเกิ้ล",
			isCustom: false,
		},
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2023-05-14",
		birthDateIsEstimated: false,
		color: "สามสี (ดำ-น้ำตาล-ขาว) มีจุดขาวที่ปลายหางและหน้าอก",
		initialWeightKg: 10.8,
		currentWeightKg: 11.4,
		microchipNumber: "900115000482910",
		temperament: "NERVOUS",
		status: "ACTIVE",
		photoUrl:
			"https://plus.unsplash.com/premium_photo-1723709014135-117b062f130c",
		documents: [
			{
				documentId: 1001,
				documentType: "MICROCHIP_CERT",
				title: "ใบรับรองการฝังไมโครชิปมาตรฐาน ISO",
				fileName: "microchip_cert_mocha_900115000482910.pdf",
				fileSizeLabel: "420 KB",
				fileUrl: "/mock/documents/microchip_cert_mocha.pdf",
				uploadedAt: "2025-11-20T19:15:00+07:00",
			},
			{
				documentId: 1002,
				documentType: "PEDIGREE",
				title: "ใบพันธุ์ประวัติสมาคมพัฒนาพันธุ์สุนัข",
				fileName: "pedigree_beagle_mocha.jpg",
				fileSizeLabel: "1.8 MB",
				fileUrl: "/mock/documents/pedigree_mocha.jpg",
				uploadedAt: "2025-11-20T19:18:00+07:00",
			},
		],
		owner: {
			ownerId: 1,
			ownerCode: "OWN-20261120-0001",
			ownerType: "INDIVIDUAL",
			prefix: "MR",
			firstName: "เอกนิติ",
			lastName: "เลี้ยงหมา",
			phoneNumber: "0921874669",
			lineId: "a.line",
			email: "qatest001@example.com",
			defaultAddress: {
				addressId: 1,
				addressLine: "88/12 ซอยสุขุมวิท 55",
				subdistrict: "คลองตันเหนือ",
				district: "วัฒนา",
				province: "กรุงเทพมหานคร",
				postalCode: "10110",
			},
			consents: {
				appointment: false,
				media: false,
			},
		},
		createdAt: "2025-11-20T19:12:00+07:00",
		updatedAt: "2026-11-19T14:20:00+07:00",
	},
	"2": {
		petId: 2,
		petCode: "PET-20261130-0002",
		petName: "ส้มจี๊ด",
		species: {
			speciesId: 2,
			code: "FELINE",
			name: "Cat",
			nameTh: "แมว",
			group: "FELINE",
		},
		breed: {
			breedId: 201,
			breedName: "พันธุ์ผสม / แมวไทยขนสั้น",
			isCustom: false,
		},
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2024-03-01",
		birthDateIsEstimated: true,
		color: "ส้มลายเสือ (Ginger Tabby) ถุงเท้าขาว 4 ข้าง",
		initialWeightKg: 4.2,
		currentWeightKg: 4.2,
		microchipNumber: null,
		temperament: "DOCILE",
		status: "ACTIVE",
		photoUrl: "https://images.unsplash.com/photo-1609284568429-b73c7ea66d71",
		documents: [],
		owner: {
			ownerId: 2,
			ownerCode: "OWN-20261120-0002",
			ownerType: "INDIVIDUAL",
			prefix: "MS",
			firstName: "ภัทรวดี",
			lastName: "เลี้ยงแมว",
			phoneNumber: "0915454904",
			lineId: null,
			email: null,
			defaultAddress: {
				addressId: 2,
				addressLine: "120/8 หมู่ 4 ถนนเพชรเกษม",
				subdistrict: "หนองค้างพลู",
				district: "หนองแขม",
				province: "กรุงเทพมหานคร",
				postalCode: "10160",
			},
			consents: {
				appointment: false,
				media: false,
			},
		},
		createdAt: "2026-11-30T10:05:00+07:00",
		updatedAt: "2026-11-30T10:05:00+07:00",
	},
	"3": {
		petId: 3,
		petCode: "PET-20261130-0003",
		petName: "ลัคกี้",
		species: {
			speciesId: 1,
			code: "CANINE",
			name: "Dog",
			nameTh: "สุนัข",
			group: "CANINE",
		},
		breed: {
			breedId: 103,
			breedName: "โกลเด้น รีทรีฟเวอร์",
			isCustom: false,
		},
		sex: "FEMALE",
		reproductiveStatus: "INTACT",
		dateOfBirth: "2021-08-22",
		birthDateIsEstimated: false,
		color: "สีทองครีม (Golden Cream) มีแผลเป็นจางๆ เหนือคิ้วซ้าย",
		initialWeightKg: 29.6,
		currentWeightKg: 29.6,
		microchipNumber: "900118000912345",
		temperament: "DOCILE",
		status: "DECEASED",
		photoUrl:
			"https://plus.unsplash.com/premium_photo-1661951641996-3685492b78ed",
		documents: [
			{
				documentId: 3001,
				documentType: "MICROCHIP_CERT",
				title: "ใบรับรองหมายเลขไมโครชิป",
				fileName: "lucky_microchip_certificate.pdf",
				fileSizeLabel: "380 KB",
				fileUrl: "/mock/documents/lucky_microchip.pdf",
				uploadedAt: "2025-09-14T11:30:00+07:00",
			},
			{
				documentId: 3002,
				documentType: "HEALTH_CERT",
				title: "เอกสารสรุปประวัติส่งต่อจากโรงพยาบาลสัตว์ทองหล่อ",
				fileName: "referral_summary_thonglor_lucky.pdf",
				fileSizeLabel: "2.1 MB",
				fileUrl: "/mock/documents/referral_lucky.pdf",
				uploadedAt: "2025-09-14T11:32:00+07:00",
			},
		],
		owner: {
			ownerId: 3,
			ownerCode: "OWN-20261120-0003",
			ownerType: "INDIVIDUAL",
			prefix: "MRS",
			firstName: "กัญญาณัฐ",
			lastName: "ใจดีมีสุข",
			phoneNumber: "0819342218",
			lineId: "kanyanat.pet",
			email: "qatest003@example.com",
			defaultAddress: {
				addressId: 3,
				addressLine: "45/19 หมู่บ้านพฤกษา ซอยแจ้งวัฒนะ 14",
				subdistrict: "ทุ่งสองห้อง",
				district: "หลักสี่",
				province: "กรุงเทพมหานคร",
				postalCode: "10210",
			},
			consents: {
				appointment: true,
				media: false,
			},
		},
		createdAt: "2025-09-14T11:15:00+07:00",
		updatedAt: "2026-09-15T16:40:00+07:00",
	},
	"4": {
		petId: 4,
		petCode: "PET-20261130-0004",
		petName: "ปุยฝ้าย",
		species: {
			speciesId: 3,
			code: "RABBIT",
			name: "Rabbit",
			nameTh: "กระต่าย",
			group: "EXOTIC",
		},
		breed: {
			breedId: 303,
			breedName: "ฮอลแลนด์ ลอป",
			isCustom: false,
		},
		sex: "MALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: "2024-10-12",
		birthDateIsEstimated: false,
		color: "ขาวล้วน (Pure White) หูตกยาว ปลายจมูกชมพู",
		initialWeightKg: 1.65,
		currentWeightKg: 1.65,
		microchipNumber: null,
		temperament: "DOCILE",
		status: "ACTIVE",
		photoUrl: null,
		documents: [
			{
				documentId: 4001,
				documentType: "OWNERSHIP_DOC",
				title: "บันทึกการรับเข้าดูแลจากโครงการอุปการะสัตว์",
				fileName: "adoption_custody_puifai.pdf",
				fileSizeLabel: "615 KB",
				fileUrl: "/mock/documents/adoption_puifai.pdf",
				uploadedAt: "2026-11-18T14:00:00+07:00",
			},
		],
		owner: {
			ownerId: 5,
			ownerCode: "OWN-20261121-0005",
			ownerType: "JURISTIC",
			prefix: "NON_PROFIT",
			firstName: "มูลนิธิเพื่อสุนัขและแมวจรจัดแห่งประเทศไทย",
			lastName: null,
			phoneNumber: "0894462991",
			lineId: null,
			email: null,
			defaultAddress: null,
			consents: {
				appointment: true,
				media: true,
			},
		},
		createdAt: "2026-11-18T13:45:00+07:00",
		updatedAt: "2026-11-18T14:00:00+07:00",
	},
	"5": {
		petId: 5,
		petCode: "PET-20261130-0005",
		petName: "ชาไทย",
		species: {
			speciesId: 2,
			code: "FELINE",
			name: "Cat",
			nameTh: "แมว",
			group: "FELINE",
		},
		breed: {
			breedId: 203,
			breedName: "บริติช ชอร์ตแฮร์",
			isCustom: false,
		},
		sex: "FEMALE",
		reproductiveStatus: "NEUTERED",
		dateOfBirth: null,
		birthDateIsEstimated: false,
		color: "ส้มอมน้ำตาล (Cinnamon) ตาสีทองแดง ขนแน่นสั้น",
		initialWeightKg: 5.1,
		currentWeightKg: 5.4,
		microchipNumber: "900115000774123",
		temperament: "NEEDS_MUZZLE",
		status: "LOST",
		photoUrl: "https://images.unsplash.com/photo-1629624467541-f73ef8f12df2",
		documents: [
			{
				documentId: 5001,
				documentType: "MICROCHIP_CERT",
				title: "เอกสารยืนยันรหัสไมโครชิป (ใช้ยืนยันเมื่อพบสัตว์สูญหาย)",
				fileName: "microchip_chathai_900115000774123.pdf",
				fileSizeLabel: "510 KB",
				fileUrl: "/mock/documents/microchip_chathai.pdf",
				uploadedAt: "2026-11-21T10:15:00+07:00",
			},
		],
		owner: {
			ownerId: 4,
			ownerCode: "OWN-20261120-0004",
			ownerType: "JURISTIC",
			prefix: "COMMERCIAL",
			firstName: "บริษัท สยามเพ็ท จำกัด",
			lastName: null,
			phoneNumber: "0870957124",
			lineId: "c.line",
			email: "qatest004@example.com",
			defaultAddress: null,
			consents: {
				appointment: false,
				media: false,
			},
		},
		createdAt: "2026-11-21T10:00:00+07:00",
		updatedAt: "2026-11-29T18:30:00+07:00",
	},
};

export function usePetGeneralInfoMock() {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const pet =
		MOCK_GENERAL_INFO_BY_PET_ID[petId] ?? MOCK_GENERAL_INFO_BY_PET_ID["1"];

	return {
		petId,
		pet,
	};
}
