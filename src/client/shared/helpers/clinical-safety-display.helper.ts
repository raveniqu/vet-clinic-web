import {
	formatThaiLongDate,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type {
	PetAllergySeverityDto,
	PetAllergyTypeDto,
	PetAllergyVerificationStatusDto,
	PetChronicConditionSeverityDto,
	PetChronicConditionStatusDto,
	PetClinicalDataSourceDto,
	PetMedicalAlertCategoryDto,
	PetMedicalAlertSeverityDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetAllergyDto,
	PetChronicConditionDto,
	PetMedicalAlertDto,
	VaccineSafetyAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";

export type SelectedSafetyDetailItem =
	| { kind: "ALLERGY"; data: PetAllergyDto }
	| { kind: "CONDITION"; data: PetChronicConditionDto };

const ALLERGY_SEVERITY_PRIORITY: Record<PetAllergySeverityDto, number> = {
	LIFE_THREATENING: 0,
	SEVERE: 1,
	MODERATE: 2,
	MILD: 3,
	UNKNOWN: 4,
};

const ALLERGY_VERIFICATION_PRIORITY: Record<
	PetAllergyVerificationStatusDto,
	number
> = {
	CONFIRMED: 0,
	SUSPECTED: 1,
	RESOLVED: 2,
	REFUTED: 3,
};

const CONDITION_STATUS_PRIORITY: Record<PetChronicConditionStatusDto, number> =
	{
		ACTIVE: 0,
		SUSPECTED: 1,
		CONTROLLED: 2,
		IN_REMISSION: 3,
		RESOLVED: 4,
	};

const CONDITION_SEVERITY_PRIORITY: Record<
	PetChronicConditionSeverityDto,
	number
> = {
	SEVERE: 0,
	MODERATE: 1,
	MILD: 2,
	UNKNOWN: 3,
};

const ALERT_SEVERITY_PRIORITY: Record<PetMedicalAlertSeverityDto, number> = {
	CRITICAL: 0,
	HIGH: 1,
	WARNING: 2,
	INFO: 3,
};

export function formatAllergyTypeLabel(type: PetAllergyTypeDto): string {
	switch (type) {
		case "MEDICATION":
			return "แพ้ยา";
		case "VACCINE":
			return "แพ้วัคซีน";
		case "FOOD":
			return "แพ้อาหาร";
		case "CHEMICAL":
			return "แพ้สารเคมี";
		case "ENVIRONMENTAL":
			return "แพ้สิ่งแวดล้อม";
		case "OTHER":
			return "แพ้สารอื่นๆ";
	}
}

export function formatAllergySeverityLabel(
	severity: PetAllergySeverityDto,
): string {
	switch (severity) {
		case "LIFE_THREATENING":
			return "อันตรายถึงชีวิต";
		case "SEVERE":
			return "รุนแรง";
		case "MODERATE":
			return "ปานกลาง";
		case "MILD":
			return "เล็กน้อย";
		case "UNKNOWN":
			return "ไม่ระบุความรุนแรง";
	}
}

export function formatAllergyVerificationLabel(
	status: PetAllergyVerificationStatusDto,
): string {
	switch (status) {
		case "CONFIRMED":
			return "ยืนยันแล้ว";
		case "SUSPECTED":
			return "สงสัย / รอยืนยัน";
		case "REFUTED":
			return "ตรวจแล้วไม่แพ้";
		case "RESOLVED":
			return "ยุติภาวะแพ้แล้ว";
	}
}

export function formatDataSourceLabel(
	source: PetClinicalDataSourceDto,
): string {
	switch (source) {
		case "CLINICIAN_OBSERVED":
			return "สัตวแพทย์ตรวจพบ";
		case "TEST_CONFIRMED":
			return "ยืนยันจากผลตรวจ";
		case "EXTERNAL_RECORD":
			return "ประวัติจากคลินิกอื่น";
		case "OWNER_REPORTED":
			return "เจ้าของแจ้ง";
	}
}

export function formatConditionStatusLabel(
	status: PetChronicConditionStatusDto,
): string {
	switch (status) {
		case "ACTIVE":
			return "กำลังรักษาต่อเนื่อง";
		case "SUSPECTED":
			return "สงสัย / รอยืนยัน";
		case "CONTROLLED":
			return "ควบคุมอาการได้";
		case "IN_REMISSION":
			return "อาการสงบ";
		case "RESOLVED":
			return "รักษาหาย / สิ้นสุดแล้ว";
	}
}

export function formatConditionSeverityLabel(
	severity: PetChronicConditionSeverityDto,
): string {
	switch (severity) {
		case "SEVERE":
			return "รุนแรง";
		case "MODERATE":
			return "ปานกลาง";
		case "MILD":
			return "เล็กน้อย";
		case "UNKNOWN":
			return "ไม่ระบุ";
	}
}

export function formatAlertCategoryLabel(
	category: PetMedicalAlertCategoryDto,
): string {
	switch (category) {
		case "MEDICATION_PRECAUTION":
			return "ข้อควรระวังการใช้ยา";
		case "ANESTHESIA_RISK":
			return "ความเสี่ยงวางยาสลบ";
		case "INFECTIOUS_RISK":
			return "ความเสี่ยงโรคติดต่อ";
		case "HIGH_RISK_PATIENT":
			return "ผู้ป่วยความเสี่ยงสูง";
	}
}

export function formatAlertSeverityLabel(
	severity: PetMedicalAlertSeverityDto,
): string {
	switch (severity) {
		case "CRITICAL":
			return "วิกฤต";
		case "HIGH":
			return "ความเสี่ยงสูง";
		case "WARNING":
			return "ควรเฝ้าระวัง";
		case "INFO":
			return "ข้อมูลเพิ่มเติม";
	}
}

export function formatSafetyShortDate(isoDate: string | null): string {
	return formatThaiShortDate(isoDate, "ไม่ระบุวันที่");
}

export function formatSafetyLongDate(isoDate: string | null): string {
	return formatThaiLongDate(isoDate, "ไม่ระบุวันที่");
}

export function sortVaccineSafetyAlerts(
	alerts: readonly VaccineSafetyAlertDto[],
): readonly VaccineSafetyAlertDto[] {
	return [...alerts].sort(
		(a, b) =>
			ALLERGY_SEVERITY_PRIORITY[a.severity] -
				ALLERGY_SEVERITY_PRIORITY[b.severity] ||
			b.recordedDate.localeCompare(a.recordedDate),
	);
}

export function partitionMedicalAlerts(
	medicalAlerts: readonly PetMedicalAlertDto[],
) {
	const activeAlerts = medicalAlerts
		.filter((item) => item.isActive)
		.sort(
			(a, b) =>
				ALERT_SEVERITY_PRIORITY[a.severity] -
					ALERT_SEVERITY_PRIORITY[b.severity] ||
				b.effectiveFrom.localeCompare(a.effectiveFrom),
		);

	const deactivatedAlerts = medicalAlerts
		.filter((item) => !item.isActive)
		.sort((a, b) =>
			(b.deactivatedAt ?? b.effectiveFrom).localeCompare(
				a.deactivatedAt ?? a.effectiveFrom,
			),
		);

	return {
		activeAlerts,
		deactivatedAlerts,
	};
}

export function partitionAllergies(allergies: readonly PetAllergyDto[]) {
	const activeAllergies = allergies
		.filter(
			(item) =>
				item.verificationStatus === "CONFIRMED" ||
				item.verificationStatus === "SUSPECTED",
		)
		.sort((a, b) => {
			const severityDiff =
				ALLERGY_SEVERITY_PRIORITY[a.severity] -
				ALLERGY_SEVERITY_PRIORITY[b.severity];
			if (severityDiff !== 0) return severityDiff;
			return (
				ALLERGY_VERIFICATION_PRIORITY[a.verificationStatus] -
				ALLERGY_VERIFICATION_PRIORITY[b.verificationStatus]
			);
		});

	const archivedAllergies = allergies
		.filter(
			(item) =>
				item.verificationStatus === "REFUTED" ||
				item.verificationStatus === "RESOLVED",
		)
		.sort((a, b) =>
			(b.verifiedAt ?? b.identifiedDate ?? "").localeCompare(
				a.verifiedAt ?? a.identifiedDate ?? "",
			),
		);

	return {
		activeAllergies,
		archivedAllergies,
		hasCriticalAllergy: activeAllergies.some(
			(item) =>
				item.severity === "LIFE_THREATENING" || item.severity === "SEVERE",
		),
	};
}

export function partitionChronicConditions(
	chronicConditions: readonly PetChronicConditionDto[],
) {
	const activeConditions = chronicConditions
		.filter((item) => item.conditionStatus !== "RESOLVED")
		.sort((a, b) => {
			const statusDiff =
				CONDITION_STATUS_PRIORITY[a.conditionStatus] -
				CONDITION_STATUS_PRIORITY[b.conditionStatus];
			if (statusDiff !== 0) return statusDiff;
			return (
				CONDITION_SEVERITY_PRIORITY[a.severity] -
				CONDITION_SEVERITY_PRIORITY[b.severity]
			);
		});

	const resolvedConditions = chronicConditions
		.filter((item) => item.conditionStatus === "RESOLVED")
		.sort((a, b) =>
			(b.diagnosedDate ?? "").localeCompare(a.diagnosedDate ?? ""),
		);

	return {
		activeConditions,
		resolvedConditions,
		hasSevereCondition: activeConditions.some(
			(item) => item.severity === "SEVERE" || item.conditionStatus === "ACTIVE",
		),
	};
}
