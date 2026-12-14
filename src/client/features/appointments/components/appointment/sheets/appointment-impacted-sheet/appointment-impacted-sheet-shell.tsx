import { CalendarX2 } from "lucide-react";
import { useAppointmentImpactedSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-impacted-sheet";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { AppointmentImpactedListBody } from "./appointment-impacted-list-body";
import { AppointmentImpactedSheetFooter } from "./appointment-impacted-sheet-footer";

export function AppointmentImpactedSheetShell() {
	const { isOpen, handleOpenChange } = useAppointmentImpactedSheet();

	return (
		<Sheet open={isOpen} onOpenChange={handleOpenChange}>
			<AppSheetContent className="flex h-full flex-col gap-0 p-0">
				<AppSheetHeader className="gap-2 px-4 pt-6 pb-4 sm:px-6">
					<div className="flex flex-col gap-1 pr-8">
						<AppSheetTitle icon={CalendarX2}>
							จัดการนัดหมายที่ได้รับผลกระทบ
						</AppSheetTitle>
						<AppSheetDescription>
							โอนเคสให้สัตวแพทย์ที่ว่าง เลื่อนนัด หรือยกเลิกนัดที่ชนวันลา บล็อกเวลา และวันหยุดคลินิก
							พร้อมตรวจสิทธิ์แจ้งเตือน PDPA อัตโนมัติ
						</AppSheetDescription>
					</div>
				</AppSheetHeader>

				<Separator />

				<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
					<AppointmentImpactedListBody />
				</div>

				<Separator />

				<AppointmentImpactedSheetFooter />
			</AppSheetContent>
		</Sheet>
	);
}
