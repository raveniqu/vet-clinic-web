import { cn } from "cn";
import { ArrowUpRight, Info, ShieldAlert, Stethoscope } from "lucide-react";
import {
	formatAlertCategoryLabel,
	formatAlertSeverityLabel,
	formatSafetyLongDate,
	usePetAllergyRecordsContext,
} from "#/client/features/pets/contexts/pet-allergy-records.context";
import {
	GhostBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { PetAllergyDetailSheet } from "./pet-allergy-detail-sheet";
import { PetAllergyListCard } from "./pet-allergy-list-card";
import { PetChronicConditionsCard } from "./pet-chronic-conditions-card";

export function PetAllergyRecords() {
	const {
		isDeceased,
		lastReviewedAt,
		lastReviewedByName,
		medicalAlerts,
		onOpenMedicalRecord,
	} = usePetAllergyRecordsContext();

	return (
		<div className="flex flex-col gap-6 pt-4">
			{isDeceased ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info aria-hidden="true" />
					<AlertTitle>สัตว์เลี้ยงอยู่ในสถานะเสียชีวิต</AlertTitle>
					<AlertDescription className="leading-relaxed">
						ข้อมูลประวัติการแพ้ยา โรคประจำตัว
						และคำเตือนทางการแพทย์ทั้งหมดยังคงถูกเก็บรักษาไว้เป็นหลักฐานเวชระเบียนสำหรับการตรวจสอบย้อนหลัง
					</AlertDescription>
				</Alert>
			) : null}

			{medicalAlerts.map((alert) => {
				const isHighRisk =
					alert.severity === "CRITICAL" || alert.severity === "HIGH";

				return (
					<Alert
						key={alert.alertId}
						variant={isHighRisk ? "destructive" : "default"}
						className="gap-2 has-[>svg]:gap-x-4"
					>
						<ShieldAlert aria-hidden="true" />
						<AlertTitle className="flex flex-wrap items-center gap-2">
							<span>{alert.title}</span>
							{isHighRisk ? (
								<NegativeBadge>
									{formatAlertSeverityLabel(alert.severity)}
								</NegativeBadge>
							) : (
								<WarningBadge>
									{formatAlertSeverityLabel(alert.severity)}
								</WarningBadge>
							)}
							<GhostBadge>
								{formatAlertCategoryLabel(alert.category)}
							</GhostBadge>
						</AlertTitle>
						<AlertDescription className="flex flex-col gap-2 leading-relaxed">
							<span>{alert.description}</span>
							<span className="text-sm opacity-80">
								มีผลตั้งแต่{" "}
								<time dateTime={alert.effectiveFrom} className="tabular-nums">
									{formatSafetyLongDate(alert.effectiveFrom)}
								</time>
								{" · บันทึกโดย "}
								{alert.createdByName}
							</span>
						</AlertDescription>
					</Alert>
				);
			})}

			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<p className="text-sm leading-relaxed text-muted-foreground">
					{lastReviewedAt ? (
						<>
							ทบทวนข้อมูลความปลอดภัยล่าสุด:{" "}
							<time
								dateTime={lastReviewedAt}
								className="font-medium text-foreground tabular-nums"
							>
								{formatSafetyLongDate(lastReviewedAt)}
							</time>
							{lastReviewedByName ? ` โดย ${lastReviewedByName}` : ""}
						</>
					) : (
						"ยังไม่มีบันทึกการทบทวนประวัติการแพ้และโรคประจำตัวโดยสัตวแพทย์"
					)}
				</p>

				<Button
					type="button"
					variant="ghost"
					size="sm"
					className={cn("px-4!", BUTTON_TRANSLUCENT_CLASSNAME)}
					onClick={onOpenMedicalRecord}
				>
					<Stethoscope data-icon="inline-start" aria-hidden="true" />
					<span>ไปหน้าเวชระเบียน</span>
					<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
				</Button>
			</div>

			<div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
				<PetAllergyListCard />
				<PetChronicConditionsCard />
			</div>

			<PetAllergyDetailSheet />
		</div>
	);
}
