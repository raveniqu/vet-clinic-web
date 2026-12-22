import { ShieldAlert, ShieldCheck, Syringe } from "lucide-react";
import { EncounterSafetyStrip } from "#/client/features/encounters/components/details/chrome/encounter-safety-strip";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterSafetySectionSwitcher } from "#/client/features/encounters/hooks/use-encounter-safety-section-switcher";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/client/shared/shadcn/components/ui/tabs";
import { EncounterAllergiesCard } from "./encounter-allergies-card";
import { EncounterChronicConditionsCard } from "./encounter-chronic-conditions-card";
import { EncounterMedicalAlertsCard } from "./encounter-medical-alerts-card";
import { EncounterSafetyIntakeCard } from "./encounter-safety-intake-card";
import { EncounterVaccineCategoryBar } from "./encounter-vaccine-category-bar";
import { EncounterVaccineHistoryCard } from "./encounter-vaccine-history-card";
import { EncounterVaccinePlansCard } from "./encounter-vaccine-plans-card";

export function EncounterSafetySectionSwitcher() {
	const { activeSafetySection, setSafetySection } = useEncounterDetailContext();
	const {
		isUnassessed,
		activeSafetyItemsCount,
		hasHighRiskSafety,
		urgentVaccinesCount,
		visibleOverdueCount,
		activePlansCount,
		totalHistoryCount,
	} = useEncounterSafetySectionSwitcher();

	return (
		<Tabs
			value={activeSafetySection}
			onValueChange={(nextValue) => {
				if (nextValue === "safety" || nextValue === "vaccines") {
					setSafetySection(nextValue);
				}
			}}
			className="flex flex-col gap-4"
		>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					<h3 className="text-base font-semibold tracking-tight md:text-lg">
						{activeSafetySection === "safety"
							? "โปรไฟล์ความปลอดภัยและประวัติแพ้"
							: "สมุดวัคซีนและแผนการป้องกันโรค"}
					</h3>
					<p className="text-sm leading-relaxed text-muted-foreground">
						{activeSafetySection === "safety"
							? "คัดกรองแรกรับ ข้อควรระวังทางการแพทย์สำคัญ ประวัติการแพ้ และโรคประจำตัว"
							: "บันทึกการฉีดวัคซีน ป้องกันปรสิต วางแผนล่วงหน้า และตรวจสอบใบเบิกคลังยา"}
					</p>
				</div>

				<TabsList className="h-auto min-h-11 w-full flex-wrap justify-start gap-1 p-1 sm:ml-auto sm:w-fit">
					<TabsTrigger value="safety" className="gap-2 rounded-3xl">
						{hasHighRiskSafety || isUnassessed ? (
							<ShieldAlert aria-hidden="true" />
						) : (
							<ShieldCheck aria-hidden="true" />
						)}
						<span>ความปลอดภัยและประวัติแพ้</span>
						{activeSafetyItemsCount > 0 ? (
							hasHighRiskSafety ? (
								<NegativeBadge className="tabular-nums">
									{activeSafetyItemsCount}
								</NegativeBadge>
							) : (
								<WarningBadge className="tabular-nums">
									{activeSafetyItemsCount}
								</WarningBadge>
							)
						) : isUnassessed ? (
							<WarningBadge>รอคัดกรอง</WarningBadge>
						) : (
							<SuccessBadge>ปกติ</SuccessBadge>
						)}
					</TabsTrigger>

					<TabsTrigger value="vaccines" className="gap-2 rounded-3xl">
						<Syringe aria-hidden="true" />
						<span>สมุดวัคซีนและป้องกันโรค</span>
						{urgentVaccinesCount > 0 ? (
							visibleOverdueCount > 0 ? (
								<NegativeBadge className="tabular-nums">
									รอฉีด {urgentVaccinesCount}
								</NegativeBadge>
							) : (
								<WarningBadge className="tabular-nums">
									ครบกำหนด {urgentVaccinesCount}
								</WarningBadge>
							)
						) : activePlansCount > 0 ? (
							<GhostBadge className="tabular-nums">
								แผน {activePlansCount}
							</GhostBadge>
						) : (
							<GhostBadge className="tabular-nums">
								ประวัติ {totalHistoryCount}
							</GhostBadge>
						)}
					</TabsTrigger>
				</TabsList>
			</div>

			<TabsContent value="safety" className="flex flex-col gap-6 pt-2">
				<EncounterSafetyIntakeCard />
				<EncounterMedicalAlertsCard />
				<div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
					<EncounterAllergiesCard />
					<EncounterChronicConditionsCard />
				</div>
			</TabsContent>

			<TabsContent value="vaccines" className="flex flex-col gap-6 pt-2">
				<EncounterSafetyStrip />
				<EncounterVaccineCategoryBar />
				<EncounterVaccinePlansCard />
				<EncounterVaccineHistoryCard />
			</TabsContent>
		</Tabs>
	);
}
