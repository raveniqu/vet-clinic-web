import type {
	PetSex,
	PetStatus,
	ReproductiveStatus,
	SpeciesGroup,
	TemperamentAlert,
} from "#/client/features/pets/models/pet-form.model";

export function getSpeciesBadgeToneClass(group: SpeciesGroup): string {
	switch (group) {
		case "CANINE":
			return "bg-info/10 text-info";
		case "FELINE":
			return "bg-warning/10 text-warning";
		case "EXOTIC":
			return "bg-primary/10 text-primary";
	}
}

export function formatPetSexLabel(sex: PetSex): string {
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
	status: ReproductiveStatus,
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

export function formatPetStatusLabel(status: PetStatus): string {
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

export function formatPetStatusShortLabel(status: PetStatus): string {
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

export function formatTemperamentLabel(temperament: TemperamentAlert): string {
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
	temperament: TemperamentAlert,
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
