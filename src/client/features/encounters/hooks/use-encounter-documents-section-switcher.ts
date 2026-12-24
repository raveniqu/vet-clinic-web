import { useMemo } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";

export function useEncounterDocumentsSectionSwitcher() {
	const { merged, activeDocumentsSection, setDocumentsSection } =
		useEncounterDetailContext();
	const { followUps, medicalDocuments, amendments } = merged.detail;

	const counts = useMemo(() => {
		const pendingCount = followUps.filter(
			(item) => item.status === "PENDING",
		).length;
		const scheduledCount = followUps.filter(
			(item) => item.status === "SCHEDULED",
		).length;
		const activeFollowUpCount = pendingCount + scheduledCount;
		const documentCount = medicalDocuments.length;
		const amendmentCount = amendments.length;

		return {
			pendingCount,
			scheduledCount,
			activeFollowUpCount,
			documentCount,
			amendmentCount,
			docsAndAmendmentsTotal: documentCount + amendmentCount,
		};
	}, [amendments.length, followUps, medicalDocuments.length]);

	const heading = useMemo(
		() =>
			activeDocumentsSection === "follow-ups"
				? {
						title: "นัดติดตามผลหลังรักษา",
						description:
							"วางแผนติดตามอาการ ตัดไหม ฟังผลตรวจ หรือส่งต่อสร้างนัดหมายจริงไปยังหน้าตารางนัดหมาย",
					}
				: {
						title: "เอกสารทางการแพทย์และแก้ไขย้อนหลัง",
						description:
							"จัดร่างและออกเอกสารทางการแพทย์พร้อมเลขที่ใบอนุญาต รวมถึงบันทึกแก้ไขเพิ่มเติมเวชระเบียนหลังปิดเคส",
					},
		[activeDocumentsSection],
	);

	return {
		activeDocumentsSection,
		setDocumentsSection,
		heading,
		...counts,
	};
}
