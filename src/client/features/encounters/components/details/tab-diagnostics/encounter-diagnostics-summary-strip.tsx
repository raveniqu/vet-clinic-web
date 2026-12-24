import { AlertTriangle, FlaskConical, ReceiptText } from "lucide-react";
import { useEncounterDiagnosticsSummaryStrip } from "#/client/features/encounters/hooks/use-encounter-diagnostics-summary-strip";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterDiagnosticsSummaryStrip() {
	const {
		totalActiveOrders,
		inHouseCount,
		outsourcedCount,
		pendingCount,
		resultReadyCount,
		criticalOrderCount,
		hasCriticalUnreviewed,
		estimatedTotalLabel,
	} = useEncounterDiagnosticsSummaryStrip();

	return (
		<ItemGroup className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className="size-10 rounded-xl bg-primary/10 text-primary"
				>
					<FlaskConical aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						คำสั่งตรวจในเคส
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{totalActiveOrders} รายการ
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						ตรวจในคลินิก {inHouseCount} รายการ · ส่งแล็บภายนอก {outsourcedCount}{" "}
						รายการ
					</ItemDescription>
				</ItemContent>
			</Item>

			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className={
						hasCriticalUnreviewed
							? "size-10 rounded-xl bg-destructive/10 text-destructive"
							: "size-10 rounded-xl bg-warning/15 text-warning"
					}
				>
					<AlertTriangle aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						รอผลตรวจและค่าวิกฤต
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{pendingCount > 0 ? `รอปิดผล ${pendingCount} รายการ` : "ครบถ้วนแล้ว"}
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						รอสัตวแพทย์ตรวจ {resultReadyCount} รายการ · ค่าวิกฤตเร่งด่วน{" "}
						{criticalOrderCount} รายการ
					</ItemDescription>
				</ItemContent>
			</Item>

			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className="size-10 rounded-xl bg-primary/10 text-primary"
				>
					<ReceiptText aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						ยอดประมาณการตรวจวินิจฉัย
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{estimatedTotalLabel}
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed">
						อ้างอิงราคาบริการกลางของคลินิก (ไม่รวมรายการที่ยกเลิก)
					</ItemDescription>
				</ItemContent>
			</Item>
		</ItemGroup>
	);
}
