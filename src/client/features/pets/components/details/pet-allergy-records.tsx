import { ArrowUpRight, Stethoscope } from "lucide-react";
import { usePetAllergyRecordsContext } from "#/client/features/pets/contexts/pet-allergy-records.context";
import {
	formatAlertCategoryLabel,
	formatAlertSeverityLabel,
	formatSafetyLongDate,
} from "#/client/features/pets/helpers/pet-allergy-records.helper";
import { usePetAllergyActions } from "#/client/features/pets/hooks/use-pet-allergy-actions";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { PetAllergyDetailSheet } from "./pet-allergy-detail-sheet";
import { PetAllergyListCard } from "./pet-allergy-list-card";
import { PetChronicConditionsCard } from "./pet-chronic-conditions-card";

export function PetAllergyRecords() {
	const { isDeceased, lastReviewedAt, lastReviewedByName, medicalAlerts } =
		usePetAllergyRecordsContext();
	const { onOpenMedicalRecord } = usePetAllergyActions();

	return (
		<div className="flex flex-col gap-6 pt-4">
			{isDeceased ? (
				<AppAlert
					alertType="negative"
					title="สัตว์เลี้ยงอยู่ในสถานะเสียชีวิต"
					description="ข้อมูลประวัติการแพ้ยา โรคประจำตัวและคำเตือนทางการแพทย์ทั้งหมดยังคงถูกเก็บรักษาไว้เป็นหลักฐานเวชระเบียนสำหรับการตรวจสอบย้อนหลัง"
				/>
			) : null}

			{medicalAlerts.map((alert) => {
				const isHighRisk =
					alert.severity === "CRITICAL" || alert.severity === "HIGH";

				return (
					<AppAlert
						key={alert.alertId}
						alertType={isHighRisk ? "negative" : "ghost"}
						title={
							<div className="flex flex-wrap items-center gap-2">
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
							</div>
						}
						description={
							<div className="flex flex-col gap-2 leading-relaxed">
								<span>{alert.description}</span>
								<span className="text-sm opacity-80">
									มีผลตั้งแต่{" "}
									<time dateTime={alert.effectiveFrom} className="tabular-nums">
										{formatSafetyLongDate(alert.effectiveFrom)}
									</time>
									{" · บันทึกโดย "}
									{alert.createdByName}
								</span>
							</div>
						}
					/>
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
					variant="link"
					size="sm"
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
