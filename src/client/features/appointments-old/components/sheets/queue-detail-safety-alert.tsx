import { cn } from "cn";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { useQueueDetailSafetyAlert } from "#/client/features/appointments-old/hooks/use-queue-detail-clinical";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";

export function QueueDetailSafetyAlert() {
	const {
		shouldRender,
		tone,
		isPendingProfileCompletion,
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
			className={cn(
				"rounded-xl border-0 shadow-sm ring has-[>svg]:gap-x-4",
				tone === "destructive"
					? "bg-destructive/10 ring-destructive/30"
					: "bg-warning/10 ring-warning/30",
			)}
		>
			{tone === "destructive" ? (
				<AlertTriangle className="stroke-destructive" aria-hidden="true" />
			) : (
				<ShieldAlert className="stroke-warning" aria-hidden="true" />
			)}
			<AlertTitle
				className={cn(
					"text-base font-semibold",
					tone === "destructive" ? "text-destructive" : "text-warning",
				)}
			>
				ข้อควรระวังและข้อมูลสำคัญทางคลินิก
			</AlertTitle>
			<AlertDescription className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-warning">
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
						และความยินยอม PDPA ของเจ้าของเพิ่มเติมหลังพ้นภาวะวิกฤต
					</p>
				) : null}
			</AlertDescription>
		</Alert>
	);
}
