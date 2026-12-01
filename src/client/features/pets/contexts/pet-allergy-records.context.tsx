import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import type {
	AllergyAssessmentStatus,
	AllergySeverity,
	AllergyType,
	AllergyVerificationStatus,
	ChronicConditionSeverity,
	ChronicConditionStatus,
	ClinicalDataSource,
	ConditionAssessmentStatus,
	MedicalAlertCategory,
	MedicalAlertSeverity,
	PetAllergyMock,
	PetChronicConditionMock,
	PetMedicalAlertMock,
	PetSafetyStatus,
} from "#/client/features/pets/hooks/use-pet-allergy-records.mock";
import { usePetAllergyRecordsMock } from "#/client/features/pets/hooks/use-pet-allergy-records.mock";
import {
	formatThaiLongDate,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export type SelectedSafetyDetailItem =
	| { kind: "ALLERGY"; data: PetAllergyMock }
	| { kind: "CONDITION"; data: PetChronicConditionMock };

const ALLERGY_SEVERITY_PRIORITY: Record<AllergySeverity, number> = {
	LIFE_THREATENING: 0,
	SEVERE: 1,
	MODERATE: 2,
	MILD: 3,
	UNKNOWN: 4,
};

const ALLERGY_VERIFICATION_PRIORITY: Record<AllergyVerificationStatus, number> =
	{
		CONFIRMED: 0,
		SUSPECTED: 1,
		RESOLVED: 2,
		REFUTED: 3,
	};

const CONDITION_STATUS_PRIORITY: Record<ChronicConditionStatus, number> = {
	ACTIVE: 0,
	SUSPECTED: 1,
	CONTROLLED: 2,
	IN_REMISSION: 3,
	RESOLVED: 4,
};

const CONDITION_SEVERITY_PRIORITY: Record<ChronicConditionSeverity, number> = {
	SEVERE: 0,
	MODERATE: 1,
	MILD: 2,
	UNKNOWN: 3,
};

export function formatAllergyTypeLabel(type: AllergyType): string {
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

export function formatAllergySeverityLabel(severity: AllergySeverity): string {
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
	status: AllergyVerificationStatus,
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

export function formatDataSourceLabel(source: ClinicalDataSource): string {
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
	status: ChronicConditionStatus,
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
	severity: ChronicConditionSeverity,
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
	category: MedicalAlertCategory,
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
	severity: MedicalAlertSeverity,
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

interface PetAllergyRecordsContextValue {
	petId: string;
	petStatus: PetSafetyStatus;
	isDeceased: boolean;
	allergyAssessmentStatus: AllergyAssessmentStatus;
	conditionAssessmentStatus: ConditionAssessmentStatus;
	lastReviewedAt: string | null;
	lastReviewedByName: string | null;
	medicalAlerts: readonly PetMedicalAlertMock[];
	activeAllergies: readonly PetAllergyMock[];
	archivedAllergies: readonly PetAllergyMock[];
	hasCriticalAllergy: boolean;
	activeConditions: readonly PetChronicConditionMock[];
	resolvedConditions: readonly PetChronicConditionMock[];
	hasSevereCondition: boolean;
	selectedDetail: SelectedSafetyDetailItem | null;
	isDetailSheetOpen: boolean;
	openAllergyDetail: (allergyId: number) => void;
	openConditionDetail: (conditionId: number) => void;
	closeDetailSheet: () => void;
	onOpenMedicalRecord: () => void;
	onOpenEncounterRecord: (encounterCode: string) => void;
}

const PetAllergyRecordsContext =
	createContext<PetAllergyRecordsContextValue | null>(null);

export function PetAllergyRecordsProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		petId,
		petStatus,
		allergyAssessmentStatus,
		conditionAssessmentStatus,
		lastReviewedAt,
		lastReviewedByName,
		medicalAlerts,
		allergies,
		chronicConditions,
	} = usePetAllergyRecordsMock();

	const [prevPetId, setPrevPetId] = useState(petId);
	const [selectedTarget, setSelectedTarget] = useState<
		{ kind: "ALLERGY"; id: number } | { kind: "CONDITION"; id: number } | null
	>(null);

	if (prevPetId !== petId) {
		setPrevPetId(petId);
		setSelectedTarget(null);
	}

	const { activeAllergies, archivedAllergies, hasCriticalAllergy } =
		useMemo(() => {
			const active = allergies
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

			const archived = allergies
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
				activeAllergies: active,
				archivedAllergies: archived,
				hasCriticalAllergy: active.some(
					(item) =>
						item.severity === "LIFE_THREATENING" || item.severity === "SEVERE",
				),
			};
		}, [allergies]);

	const { activeConditions, resolvedConditions, hasSevereCondition } =
		useMemo(() => {
			const active = chronicConditions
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

			const resolved = chronicConditions
				.filter((item) => item.conditionStatus === "RESOLVED")
				.sort((a, b) =>
					(b.diagnosedDate ?? "").localeCompare(a.diagnosedDate ?? ""),
				);

			return {
				activeConditions: active,
				resolvedConditions: resolved,
				hasSevereCondition: active.some(
					(item) =>
						item.severity === "SEVERE" || item.conditionStatus === "ACTIVE",
				),
			};
		}, [chronicConditions]);

	const selectedDetail = useMemo<SelectedSafetyDetailItem | null>(() => {
		if (!selectedTarget) return null;

		if (selectedTarget.kind === "ALLERGY") {
			const match = allergies.find(
				(item) => item.allergyId === selectedTarget.id,
			);
			return match ? { kind: "ALLERGY", data: match } : null;
		}

		const match = chronicConditions.find(
			(item) => item.conditionId === selectedTarget.id,
		);
		return match ? { kind: "CONDITION", data: match } : null;
	}, [selectedTarget, allergies, chronicConditions]);

	const openAllergyDetail = useCallback((allergyId: number) => {
		setSelectedTarget({ kind: "ALLERGY", id: allergyId });
	}, []);

	const openConditionDetail = useCallback((conditionId: number) => {
		setSelectedTarget({ kind: "CONDITION", id: conditionId });
	}, []);

	const closeDetailSheet = useCallback(() => {
		setSelectedTarget(null);
	}, []);

	const onOpenMedicalRecord = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อโมดูลเวชระเบียน",
			description:
				"การบันทึก ยืนยัน (CONFIRMED) หรือเปลี่ยนแปลงสถานะประวัติแพ้ยาและโรคเรื้อรังจะพาไปที่หน้าเวชระเบียน (Domain 03) เมื่อพร้อมใช้งาน",
			type: "info",
		});
	}, []);

	const onOpenEncounterRecord = useCallback((encounterCode: string) => {
		toast.add({
			title: `รอเปิดเวชระเบียน ${encounterCode}`,
			description:
				"ลิงก์เชื่อมต่อไปยังรายการตรวจรักษา (Clinical Encounter) กำลังอยู่ในระหว่างพัฒนา",
			type: "info",
		});
	}, []);

	const value = useMemo<PetAllergyRecordsContextValue>(
		() => ({
			petId,
			petStatus,
			isDeceased: petStatus === "DECEASED",
			allergyAssessmentStatus,
			conditionAssessmentStatus,
			lastReviewedAt,
			lastReviewedByName,
			medicalAlerts,
			activeAllergies,
			archivedAllergies,
			hasCriticalAllergy,
			activeConditions,
			resolvedConditions,
			hasSevereCondition,
			selectedDetail,
			isDetailSheetOpen: selectedDetail !== null,
			openAllergyDetail,
			openConditionDetail,
			closeDetailSheet,
			onOpenMedicalRecord,
			onOpenEncounterRecord,
		}),
		[
			petId,
			petStatus,
			allergyAssessmentStatus,
			conditionAssessmentStatus,
			lastReviewedAt,
			lastReviewedByName,
			medicalAlerts,
			activeAllergies,
			archivedAllergies,
			hasCriticalAllergy,
			activeConditions,
			resolvedConditions,
			hasSevereCondition,
			selectedDetail,
			openAllergyDetail,
			openConditionDetail,
			closeDetailSheet,
			onOpenMedicalRecord,
			onOpenEncounterRecord,
		],
	);

	return (
		<PetAllergyRecordsContext.Provider value={value}>
			{children}
		</PetAllergyRecordsContext.Provider>
	);
}

export function usePetAllergyRecordsContext(): PetAllergyRecordsContextValue {
	const context = useContext(PetAllergyRecordsContext);
	if (!context) {
		throw new Error(
			"usePetAllergyRecordsContext must be used inside <PetAllergyRecordsProvider>",
		);
	}
	return context;
}
