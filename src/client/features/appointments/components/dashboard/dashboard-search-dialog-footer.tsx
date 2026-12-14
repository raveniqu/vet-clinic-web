import { useDashboardSearchDialog } from "#/client/features/appointments/hooks/use-dashboard-search-dialog";
import { Kbd, KbdGroup } from "#/client/shared/shadcn/components/ui/kbd";

export function DashboardSearchDialogFooter() {
	const { hits, totalMatchedCount, isFiltered } = useDashboardSearchDialog();

	return (
		<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted-foreground">
			<span className="tabular-nums">
				{isFiltered
					? `พบทั้งหมด ${totalMatchedCount} รายการ${
							totalMatchedCount > hits.length
								? ` (แสดง ${hits.length} รายการแรก)`
								: ""
						}`
					: `รายการสำคัญวันนี้และนัดหมายล่าสุด (${hits.length} จาก ${totalMatchedCount} รายการ)`}
			</span>

			<KbdGroup className="hidden sm:inline-flex">
				<Kbd>↑</Kbd>
				<Kbd>↓</Kbd>
				<span>เลือก</span>
				<Kbd>Enter</Kbd>
				<span>เปิดรายละเอียด</span>
				<Kbd>Esc</Kbd>
				<span>ปิด</span>
			</KbdGroup>
		</div>
	);
}
