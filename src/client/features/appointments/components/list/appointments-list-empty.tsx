import { CalendarPlus, CalendarSearch } from "lucide-react";
import { useAppointmentsTable } from "#/client/features/appointments/hooks/use-appointments-table";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function AppointmentsListEmpty() {
	const {
		isEmptyDataset,
		hasActiveFilter,
		clearAllListFilters,
		openNewBooking,
	} = useAppointmentsTable();

	return (
		<Empty className="py-12">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<CalendarSearch aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="text-base font-semibold">
					{isEmptyDataset
						? "ยังไม่มีรายการนัดหมายในระบบ"
						: "ไม่พบรายการนัดหมายตามเงื่อนไขที่เลือก"}
				</EmptyTitle>
				<EmptyDescription className="text-sm leading-relaxed">
					{isEmptyDataset
						? "เริ่มต้นสร้างนัดหมายแรกของคลินิกหรือเปิดดูแผนติดตามนัดซ้ำและวัคซีน"
						: "ลองเปลี่ยนช่วงวันที่ ล้างคำค้นหา หรือเปิดดูรายการที่เสร็จสิ้นและยกเลิก"}
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent className="flex flex-wrap items-center justify-center gap-2">
				{hasActiveFilter ? (
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={clearAllListFilters}
					>
						ล้างตัวกรองทั้งหมด
					</Button>
				) : null}
				<Button type="button" size="sm" onClick={openNewBooking}>
					<CalendarPlus data-icon="inline-start" aria-hidden="true" />
					<span>สร้างนัดหมายใหม่</span>
				</Button>
			</EmptyContent>
		</Empty>
	);
}
