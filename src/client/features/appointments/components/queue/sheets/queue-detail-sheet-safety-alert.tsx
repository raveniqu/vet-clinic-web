import { useQueueDetailSafetyAlert } from "#/client/features/appointments/hooks/queue/use-queue-detail-safety-alert";
import { AppAlert } from "#/client/shared/components/app-alert";

export function QueueDetailSheetSafetyAlert() {
	const {
		shouldRender,
		tone,
		isPendingProfileCompletion,
		temperamentCautionLabel,
		allergies,
		chronicConditions,
		criticalAlerts,
		needsAllergyAssessmentNotice,
		clinicalSafetyPromotionNote,
	} = useQueueDetailSafetyAlert();

	if (!shouldRender) {
		return null;
	}

	return (
		<AppAlert
			alertType={tone === "destructive" ? "negative" : "warning"}
			title="ข้อควรระวังและข้อมูลสำคัญทางคลินิก"
			description={
				<div className="flex flex-col gap-2">
					{temperamentCautionLabel ? (
						<p className="mb-0!">
							<span className="font-medium">นิสัยและการจับบังคับ: </span>
							<span>{temperamentCautionLabel}</span>
						</p>
					) : null}
					{criticalAlerts.length > 0 ? (
						<p className="mb-0!">
							<span className="font-medium">คำเตือนเฉพาะทาง: </span>
							<span>{criticalAlerts.join(" · ")}</span>
						</p>
					) : null}
					{allergies.length > 0 ? (
						<p className="mb-0!">
							<span className="font-medium">ประวัติแพ้ยา / อาหาร: </span>
							<span>{allergies.join(", ")}</span>
						</p>
					) : null}
					{chronicConditions.length > 0 ? (
						<p className="mb-0!">
							<span className="font-medium">โรคประจำตัว: </span>
							<span>{chronicConditions.join(", ")}</span>
						</p>
					) : null}
					{needsAllergyAssessmentNotice ? (
						<p className="mb-0!">
							ยังไม่เคยประเมินประวัติแพ้ยาและโรคประจำตัว (โปรดซักประวัติก่อนสั่งจ่ายยา)
						</p>
					) : null}
					{isPendingProfileCompletion ? (
						<p className="mb-0!">
							เคสนี้เปิดคิวผ่านทางลัดฉุกเฉินวิกฤต กรุณาอัปเดตเลขประจำตัว 13 หลัก ที่อยู่
							ความยินยอมของเจ้าของ และข้อมูลสัตว์เลี้ยงเพิ่มเติมหลังพ้นภาวะวิกฤต
						</p>
					) : null}
					{clinicalSafetyPromotionNote ? (
						<p className="mb-0! text-xs leading-relaxed text-muted-foreground">
							{clinicalSafetyPromotionNote}
						</p>
					) : null}
				</div>
			}
		/>
	);
}
