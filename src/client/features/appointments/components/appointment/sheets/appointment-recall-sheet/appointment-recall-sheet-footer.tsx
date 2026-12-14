import { useAppointmentRecallFooter } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-footer";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentRecallSheetFooter() {
	const {
		totalActionable,
		totalOverdue,
		totalActionableInActiveTab,
		filteredActionableInActiveTab,
		hasActiveFilters,
		closeSheet,
	} = useAppointmentRecallFooter();

	const summaryText = hasActiveFilters
		? `แสดง ${filteredActionableInActiveTab} จากทั้งหมด ${totalActionableInActiveTab} รายการในหมวดนี้`
		: totalActionable === 0
			? "จัดการรายการติดตามและวัคซีนครบทุกรายการแล้ว"
			: totalOverdue > 0
				? `คงค้างทั้งหมด ${totalActionable} รายการ · เกินกำหนด ${totalOverdue} รายการ`
				: `คงค้างทั้งหมด ${totalActionable} รายการ`;

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-3 bg-card/50 px-4 py-4 sm:px-6">
			<span className="text-xs leading-relaxed text-muted-foreground tabular-nums sm:text-sm">
				{summaryText}
			</span>
			<Button type="button" variant="outline" size="sm" onClick={closeSheet}>
				ปิดหน้าต่าง
			</Button>
		</AppSheetFooter>
	);
}
