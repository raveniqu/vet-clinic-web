import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	formatFullAddress,
	getOwnerDisplayName,
	OWNER_TYPE_LABEL_MAP,
	PREFIX_LABEL_MAP,
} from "#/client/features/owners/models/owners-table.model";
import type {
	PetDocumentMock,
	PetDocumentTypeDto,
	PetGeneralInfoMock,
	PetReproductiveStatusDto,
	PetSexDto,
	PetStatusDto,
	PetTemperamentDto,
} from "#/client/features/pets/hooks/use-pet-general-info.mock";
import { usePetGeneralInfoMock } from "#/client/features/pets/hooks/use-pet-general-info.mock";
import { formatMicrochipNumber } from "#/client/features/pets/models/pet-form.model";
import {
	formatPetAge,
	formatPhoneNumber,
	formatThaiLongDate,
} from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export type CopyFieldKey =
	| "petCode"
	| "microchipNumber"
	| "ownerCode"
	| "ownerPhone"
	| "ownerLineId";

export function formatPetSexLabel(sex: PetSexDto): string {
	switch (sex) {
		case "MALE":
			return "ผู้";
		case "FEMALE":
			return "เมีย";
		case "UNKNOWN":
			return "ไม่ทราบ";
	}
}

export function formatReproductiveStatusLabel(
	status: PetReproductiveStatusDto,
): string {
	switch (status) {
		case "NEUTERED":
			return "ทำหมันแล้ว";
		case "INTACT":
			return "ยังไม่ทำหมัน";
		case "UNKNOWN":
			return "ไม่ทราบสถานะทำหมัน";
	}
}

export function formatPetStatusLabel(status: PetStatusDto): string {
	switch (status) {
		case "ACTIVE":
			return "ปกติ (พร้อมรับบริการ)";
		case "INACTIVE":
			return "ปิดใช้งานชั่วคราว";
		case "LOST":
			return "สูญหาย";
		case "TRANSFERRED":
			return "ย้ายคลินิกถาวร";
		case "DECEASED":
			return "เสียชีวิต";
	}
}

export function formatPetStatusShortLabel(status: PetStatusDto): string {
	switch (status) {
		case "ACTIVE":
			return "ปกติ";
		case "INACTIVE":
			return "ปิดใช้งาน";
		case "LOST":
			return "สูญหาย";
		case "TRANSFERRED":
			return "ย้ายคลินิก";
		case "DECEASED":
			return "เสียชีวิต";
	}
}

export function formatTemperamentLabel(temperament: PetTemperamentDto): string {
	switch (temperament) {
		case "DOCILE":
			return "เชื่อง / อ่อนโยน";
		case "NERVOUS":
			return "ตื่นกลัว / กังวล";
		case "AGGRESSIVE":
			return "ดุ / ก้าวร้าว";
		case "NEEDS_MUZZLE":
			return "ต้องใส่ตะกร้อครอบปาก";
	}
}

export function formatTemperamentGuidance(
	temperament: PetTemperamentDto,
): string {
	switch (temperament) {
		case "DOCILE":
			return "นิสัยเรียบร้อย จับบังคับได้ตามปกติ";
		case "NERVOUS":
			return "ขี้กลัวและตกใจง่าย ควรเข้าหาอย่างนุ่มนวลและลดเสียงรบกวน";
		case "AGGRESSIVE":
			return "อาจกัดหรือข่วนเมื่อถูกกระตุ้น ควรมีผู้ช่วยจับบังคับที่มีประสบการณ์";
		case "NEEDS_MUZZLE":
			return "ต้องสวมตะกร้อครอบปากหรือปลอกคอกันกัดทุกครั้งเพื่อความปลอดภัยก่อนตรวจ";
	}
}

export function formatPetDocumentTypeLabel(type: PetDocumentTypeDto): string {
	switch (type) {
		case "PEDIGREE":
			return "ใบเพ็ดดีกรี";
		case "MICROCHIP_CERT":
			return "ใบรับรองไมโครชิป";
		case "HEALTH_CERT":
			return "ใบรับรองสุขภาพ";
		case "OWNERSHIP_DOC":
			return "หลักฐานการดูแล";
		case "OTHER":
			return "เอกสารอื่นๆ";
	}
}

export interface PetGeneralInfoContextValue {
	petId: string;
	pet: PetGeneralInfoMock;
	isDeceased: boolean;
	isLost: boolean;
	hasTemperamentCaution: boolean;
	isHighTemperamentRisk: boolean;
	sexLabel: string;
	reproductiveLabel: string;
	statusLabel: string;
	statusShortLabel: string;
	temperamentLabel: string;
	temperamentGuidance: string;
	ageLabel: string;
	formattedDobLabel: string;
	formattedMicrochip: string | null;
	initialWeightLabel: string;
	currentWeightLabel: string;
	formattedCreatedAt: string;
	formattedUpdatedAt: string;
	ownerDisplayName: string;
	ownerTypeLabel: string;
	ownerPrefixLabel: string;
	formattedOwnerPhone: string;
	ownerFullAddress: string | null;
	copiedField: CopyFieldKey | null;
	copyField: (key: CopyFieldKey, rawValue: string, fieldLabel: string) => void;
	onEditPet: () => void;
	onDeletePet: () => void;
	onChangePetStatus: () => void;
	onPreviewPhoto: () => void;
	onAddDocument: () => void;
	onPreviewDocument: (doc: PetDocumentMock) => void;
	onDeleteDocument: (doc: PetDocumentMock) => void;
}

const PetGeneralInfoContext = createContext<PetGeneralInfoContextValue | null>(
	null,
);

const COPY_RESET_MS = 1800;

export function PetGeneralInfoProvider({ children }: { children: ReactNode }) {
	const { petId, pet } = usePetGeneralInfoMock();
	const [copiedField, setCopiedField] = useState<CopyFieldKey | null>(null);
	const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (copyTimerRef.current) {
				clearTimeout(copyTimerRef.current);
			}
		};
	}, []);

	const copyField = useCallback(
		async (key: CopyFieldKey, rawValue: string, fieldLabel: string) => {
			const cleanValue = rawValue.trim();
			if (!cleanValue) return;

			if (!navigator.clipboard?.writeText) {
				toast.add({
					title: "เบราว์เซอร์ไม่รองรับการคัดลอกอัตโนมัติ",
					description: `กรุณาคัดลอก${fieldLabel}: ${cleanValue} ด้วยตนเอง`,
					type: "warning",
				});
				return;
			}

			try {
				await navigator.clipboard.writeText(cleanValue);
				setCopiedField(key);
				if (copyTimerRef.current) {
					clearTimeout(copyTimerRef.current);
				}
				copyTimerRef.current = setTimeout(() => {
					setCopiedField(null);
				}, COPY_RESET_MS);
				toast.add({
					title: `คัดลอก${fieldLabel}แล้ว`,
					description: cleanValue,
					type: "success",
				});
			} catch {
				toast.add({
					title: `ไม่สามารถคัดลอก${fieldLabel}ได้`,
					description: `กรุณาคัดลอกค่า ${cleanValue} ด้วยตนเอง`,
					type: "error",
				});
			}
		},
		[],
	);

	const onEditPet = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อระบบแก้ไขข้อมูลสัตว์เลี้ยง",
			description: `เตรียมเปิดฟอร์มแก้ไขข้อมูลของ "${pet.petName}" (${pet.petCode}) เมื่อ Pets API พร้อมใช้งาน`,
			type: "info",
		});
	}, [pet.petCode, pet.petName]);

	const onDeletePet = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อระบบลบข้อมูลสัตว์เลี้ยง",
			description: `การลบประวัติของ "${pet.petName}" จะตรวจสอบนัดหมายและเวชระเบียนค้างก่อนดำเนินการเมื่อเชื่อม API แล้ว`,
			type: "info",
		});
	}, [pet.petName]);

	const onChangePetStatus = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อระบบเปลี่ยนสถานะสัตว์เลี้ยง",
			description:
				"ระบบเปลี่ยนสถานะ (ปกติ / สูญหาย / ย้ายคลินิก / ปิดใช้งาน / เสียชีวิต พร้อมคำยืนยัน) กำลังรอเชื่อมต่อ Pets API",
			type: "info",
		});
	}, []);

	const onPreviewPhoto = useCallback(() => {
		if (!pet.photoUrl) return;
		toast.add({
			title: `ภาพถ่ายประจำตัวของ ${pet.petName}`,
			description: "ระบบเปิดดูภาพขยายเต็มจอจะพร้อมใช้งานใน Phase ถัดไป",
			type: "info",
		});
	}, [pet.petName, pet.photoUrl]);

	const onAddDocument = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อระบบอัปโหลดเอกสารสัตว์เลี้ยง",
			description:
				"ปุ่มอัปโหลดเอกสารประจำตัวสัตว์ (pet_documents) แยกจากฟอร์มลงทะเบียนด่วน กำลังรอเชื่อมต่อ API",
			type: "info",
		});
	}, []);

	const onPreviewDocument = useCallback((doc: PetDocumentMock) => {
		toast.add({
			title: "รอเชื่อมต่อระบบดูไฟล์เอกสาร",
			description: `ไฟล์ "${doc.fileName}" (${doc.fileSizeLabel}) จะเปิดพรีวิวได้เมื่อเชื่อมต่อระบบจัดเก็บเอกสารแล้ว`,
			type: "info",
		});
	}, []);

	const onDeleteDocument = useCallback(
		(doc: PetDocumentMock) => {
			if (pet.status === "DECEASED") {
				toast.add({
					title: "ไม่สามารถลบเอกสารของสัตว์ที่เสียชีวิตได้",
					description: `ระบบเก็บรักษา "${doc.fileName}" ไว้เป็นหลักฐานประวัติตามนโยบายคลินิก`,
					type: "warning",
				});
				return;
			}

			toast.add({
				title: "รอเชื่อมต่อระบบลบเอกสารสัตว์เลี้ยง",
				description: `เตรียมลบเอกสาร "${doc.fileName}" เมื่อเชื่อมต่อ Pets Documents API แล้ว`,
				type: "info",
			});
		},
		[pet.status],
	);

	const value = useMemo<PetGeneralInfoContextValue>(() => {
		const isDeceased = pet.status === "DECEASED";
		const isLost = pet.status === "LOST";
		const hasTemperamentCaution = pet.temperament !== "DOCILE";
		const isHighTemperamentRisk =
			pet.temperament === "AGGRESSIVE" || pet.temperament === "NEEDS_MUZZLE";

		const ageLabel = pet.dateOfBirth
			? formatPetAge(pet.dateOfBirth, pet.birthDateIsEstimated, "ไม่ทราบอายุ")
			: "ไม่ทราบอายุ";

		const formattedDobLabel = pet.dateOfBirth
			? formatThaiLongDate(pet.dateOfBirth, "ไม่ทราบวันเกิด")
			: "ไม่ทราบวันเกิด";

		const formattedMicrochip = pet.microchipNumber
			? formatMicrochipNumber(pet.microchipNumber)
			: null;

		const initialWeightLabel =
			pet.initialWeightKg !== null
				? `${pet.initialWeightKg.toLocaleString("th-TH", {
						minimumFractionDigits: 1,
						maximumFractionDigits: 2,
					})} กก.`
				: "—";

		const currentWeightLabel =
			pet.currentWeightKg !== null
				? `${pet.currentWeightKg} kg`
				: pet.initialWeightKg !== null
					? `${pet.initialWeightKg} kg`
					: "ไม่ระบุน้ำหนัก";

		const ownerDisplayName = getOwnerDisplayName({
			ownerType: pet.owner.ownerType,
			prefix: pet.owner.prefix,
			firstName: pet.owner.firstName,
			lastName: pet.owner.lastName,
		});

		const ownerFullAddress = pet.owner.defaultAddress
			? formatFullAddress(pet.owner.defaultAddress)
			: null;

		return {
			petId,
			pet,
			isDeceased,
			isLost,
			hasTemperamentCaution,
			isHighTemperamentRisk,
			sexLabel: formatPetSexLabel(pet.sex),
			reproductiveLabel: formatReproductiveStatusLabel(pet.reproductiveStatus),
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
			copiedField,
			copyField,
			onEditPet,
			onDeletePet,
			onChangePetStatus,
			onPreviewPhoto,
			onAddDocument,
			onPreviewDocument,
			onDeleteDocument,
		};
	}, [
		petId,
		pet,
		copiedField,
		copyField,
		onEditPet,
		onDeletePet,
		onChangePetStatus,
		onPreviewPhoto,
		onAddDocument,
		onPreviewDocument,
		onDeleteDocument,
	]);

	return (
		<PetGeneralInfoContext.Provider value={value}>
			{children}
		</PetGeneralInfoContext.Provider>
	);
}

export function usePetGeneralInfoContext(): PetGeneralInfoContextValue {
	const context = useContext(PetGeneralInfoContext);
	if (!context) {
		throw new Error(
			"usePetGeneralInfoContext must be used inside <PetGeneralInfoProvider>",
		);
	}
	return context;
}
