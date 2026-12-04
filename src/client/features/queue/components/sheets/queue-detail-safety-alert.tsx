import { AlertTriangle, ShieldAlert } from "lucide-react";
import { useQueueDetailSafetyAlert } from "#/client/features/queue/hooks/use-queue-detail-clinical";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";

export function QueueDetailSafetyAlert() {
	const {
		shouldRender,
		tone,
		isUnregisteredWalkIn,
		temperamentCautionLabel,
		allergies,
		chronicConditions,
		criticalAlerts,
		needsAllergyAssessmentNotice,
	} = useQueueDetailSafetyAlert();

	if (!shouldRender) {
		return null;
	}

	return (
		<Alert
			variant={tone === "destructive" ? "destructive" : "default"}
			className="rounded-3xl shadow-sm"
		>
			{tone === "destructive" ? (
				<ShieldAlert aria-hidden="true" />
			) : (
				<AlertTriangle className="text-warning" aria-hidden="true" />
			)}
			<AlertTitle className="text-sm font-semibold">
				ข้อควรระวังและข้อมูลสำคัญทางคลินิก
			</AlertTitle>
			<AlertDescription className="mt-1.5 flex flex-col gap-1.5 text-sm leading-relaxed">
				{temperamentCautionLabel ? (
					<p className="mb-0!">
						<span className="font-medium text-foreground">
							นิสัยและการจับบังคับ:{" "}
						</span>
						<span>{temperamentCautionLabel}</span>
					</p>
				) : null}

				{criticalAlerts.length > 0 ? (
					<p className="mb-0!">
						<span className="font-medium text-foreground">
							คำเตือนเฉพาะทาง:{" "}
						</span>
						<span>{criticalAlerts.join(" · ")}</span>
					</p>
				) : null}

				{allergies.length > 0 ? (
					<p className="mb-0!">
						<span className="font-medium text-foreground">
							ประวัติแพ้ยา / อาหาร:{" "}
						</span>
						<span>{allergies.join(", ")}</span>
					</p>
				) : null}

				{chronicConditions.length > 0 ? (
					<p className="mb-0!">
						<span className="font-medium text-foreground">โรคประจำตัว: </span>
						<span>{chronicConditions.join(", ")}</span>
					</p>
				) : null}

				{needsAllergyAssessmentNotice ? (
					<p className="mb-0!">
						ยังไม่เคยประเมินประวัติแพ้ยาและโรคประจำตัว (โปรดซักประวัติก่อนสั่งจ่ายยา)
					</p>
				) : null}

				{isUnregisteredWalkIn ? (
					<p className="mb-0!">
						เคสนี้ยังไม่ได้ผูกทะเบียนประวัติสัตว์เลี้ยง จึงยังไม่มีข้อมูลแพ้ยาหรือโรคประจำตัวเดิม
					</p>
				) : null}
			</AlertDescription>
		</Alert>
	);
}
