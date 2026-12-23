import { ClipboardCheck, Pill, ReceiptText } from "lucide-react";
import { useEncounterMedicationsSummaryStrip } from "#/client/features/encounters/hooks/use-encounter-medications-summary-strip";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterMedicationsSummaryStrip() {
	const {
		serviceCount,
		inClinicMedicationCount,
		serviceAndInClinicCount,
		totalPrescriptionCount,
		pendingPrescriptionCount,
		estimatedSubtotalLabel,
	} = useEncounterMedicationsSummaryStrip();

	return (
		<ItemGroup className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className="size-10 rounded-xl bg-primary/10 text-primary"
				>
					<ClipboardCheck aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						บริการและยาใช้ในห้องตรวจ
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{serviceAndInClinicCount} รายการ
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						บริการ {serviceCount} รายการ · ยาในห้องตรวจ {inClinicMedicationCount}{" "}
						รายการ
					</ItemDescription>
				</ItemContent>
			</Item>

			<Item variant="muted" className="gap-3 p-4">
				<ItemMedia
					variant="icon"
					className="size-10 rounded-xl bg-primary/10 text-primary"
				>
					<Pill aria-hidden="true" />
				</ItemMedia>
				<ItemContent className="gap-1">
					<ItemDescription className="text-xs leading-relaxed">
						ใบสั่งยากลับบ้าน
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{totalPrescriptionCount} ใบสั่งยา
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
						รอจัดจ่ายที่ห้องยา {pendingPrescriptionCount} ใบสั่งยา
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
						ยอดประมาณการเฉพาะในห้องตรวจ
					</ItemDescription>
					<ItemTitle className="text-base font-semibold tabular-nums">
						{estimatedSubtotalLabel}
					</ItemTitle>
					<ItemDescription className="line-clamp-none text-xs leading-relaxed">
						ไม่รวมค่ายาตามใบสั่งซึ่งคิดตามยอดจัดจ่ายจริงที่ห้องยา
					</ItemDescription>
				</ItemContent>
			</Item>
		</ItemGroup>
	);
}
