import { Activity, FileSignature, Scissors } from "lucide-react";
import { useEncounterSurgerySummaryStrip } from "#/client/features/encounters/hooks/use-encounter-surgery-summary-strip";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterSurgerySummaryStrip() {
	const {
		totalEstimatesCount,
		acceptedEstimateCount,
		grantedConsentCount,
		totalConsentsCount,
		totalSurgeriesCount,
		activeSurgeryCount,
		completedSurgeryCount,
		totalMonitoringLogs,
		latestMonitoringLabel,
	} = useEncounterSurgerySummaryStrip();

	return (
		<ItemGroup className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className="size-10 rounded-xl bg-primary/10 text-primary"
				>
					<FileSignature aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						ใบประเมินและใบยินยอม
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						ใบยินยอม {grantedConsentCount} / {totalConsentsCount} ฉบับ
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						ใบประเมินค่ารักษา {totalEstimatesCount} ฉบับ (ตกลงแล้ว{" "}
						{acceptedEstimateCount} ฉบับ)
					</ItemDescription>
				</ItemContent>
			</Item>

			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className={
						activeSurgeryCount > 0
							? "size-10 rounded-xl bg-warning/15 text-warning"
							: "size-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
					}
				>
					<Scissors aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						การผ่าตัดและหัตถการวันนี้
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{totalSurgeriesCount} รายการ
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						กำลังทำ/พักฟื้น {activeSurgeryCount} · เสร็จสิ้น {completedSurgeryCount}{" "}
						รายการ
					</ItemDescription>
				</ItemContent>
			</Item>

			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className="size-10 rounded-xl bg-secondary text-secondary-foreground"
				>
					<Activity aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						บันทึกเฝ้าระวังระหว่างวางยาสลบ
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{totalMonitoringLogs} ครั้ง
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						{latestMonitoringLabel}
					</ItemDescription>
				</ItemContent>
			</Item>
		</ItemGroup>
	);
}
