import { ClockAlert } from "lucide-react";
import { useAppointmentImpactedFooter } from "#/client/features/appointments/hooks/appointment/use-appointment-impacted-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentImpactedSheetFooter() {
	const {
		totalCount,
		filteredCount,
		hasActiveFilters,
		handleOpenExceptions,
		handleClose,
	} = useAppointmentImpactedFooter();

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-3 bg-card/50 px-4 py-4 sm:px-6">
			<span className="text-xs text-muted-foreground tabular-nums sm:text-sm">
				{totalCount === 0
					? "ไม่มีนัดหมายที่ได้รับผลกระทบ"
					: hasActiveFilters
						? `แสดง ${filteredCount} จากทั้งหมด ${totalCount} นัด`
						: `ต้องตรวจสอบทั้งหมด ${totalCount} นัด`}
			</span>

			<div className="flex items-center gap-2">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={handleOpenExceptions}
					className={`gap-2 ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<ClockAlert className="size-4" aria-hidden="true" />
					<span>จัดการเวลาพิเศษ</span>
				</Button>
				<Button type="button" variant="outline" size="sm" onClick={handleClose}>
					ปิดหน้าต่าง
				</Button>
			</div>
		</AppSheetFooter>
	);
}
