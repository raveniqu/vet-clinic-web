import { CalendarX2, CheckCircle2, ClockAlert } from "lucide-react";
import { ImpactedAppointmentRowProvider } from "#/client/features/appointments-old/contexts/impacted-appointment-row.context";
import { useImpactedAppointmentsSheet } from "#/client/features/appointments-old/hooks/use-impacted-appointments-sheet";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";
import { ImpactedAppointmentCard } from "./impacted-appointment-card";

export function ImpactedAppointmentsSheet() {
	const {
		isOpen,
		filterTab,
		counts,
		filteredItems,
		handleTabChange,
		handleOpenChange,
		handleCloseSheet,
		handleOpenExceptions,
	} = useImpactedAppointmentsSheet();

	return (
		<Sheet open={isOpen} onOpenChange={handleOpenChange}>
			<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0">
				<AppSheetHeader className="px-4 sm:px-6">
					<AppSheetTitle icon={CalendarX2}>
						จัดการนัดหมายที่ได้รับผลกระทบ (J-03)
					</AppSheetTitle>
					<AppSheetDescription className="text-sm leading-relaxed">
						โอนเคสให้สัตวแพทย์ที่ว่าง เลื่อนนัด หรือยกเลิกนัดที่ชนวันลา บล็อกเวลา และวันหยุดคลินิก
						พร้อมตรวจสิทธิ์แจ้งเตือน PDPA อัตโนมัติ
					</AppSheetDescription>

					<Tabs
						value={filterTab}
						onValueChange={handleTabChange}
						className="mt-2 flex flex-col gap-0"
					>
						<AppTabsList className="w-fit flex-wrap">
							<AppTabsTrigger value="ALL" className="gap-2">
								<span>ทั้งหมด</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.all}
								</Badge>
							</AppTabsTrigger>
							<AppTabsTrigger value="VET_DISRUPTION" className="gap-2">
								<span>หมอลา / บล็อกเวลา</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.vetDisruption}
								</Badge>
							</AppTabsTrigger>
							<AppTabsTrigger value="PDPA_PHONE" className="gap-2">
								<span>ต้องโทรแจ้งเอง</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.pdpaPhone}
								</Badge>
							</AppTabsTrigger>
						</AppTabsList>
					</Tabs>
				</AppSheetHeader>

				<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
					{filteredItems.length === 0 ? (
						<Empty className="gap-4 py-8">
							<EmptyHeader className="gap-2">
								<EmptyMedia variant="icon">
									<CheckCircle2 className="size-4" aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-base">
									ไม่มีนัดหมายที่ได้รับผลกระทบในหมวดนี้
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									นัดหมายทั้งหมดสอดคล้องกับตารางเวร วันลา และเวลาทำการคลินิกเรียบร้อยแล้ว
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent className="flex flex-wrap justify-center gap-2">
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={handleOpenExceptions}
								>
									<ClockAlert data-icon="inline-start" aria-hidden="true" />
									<span>จัดการบล็อกเวลาสัตวแพทย์</span>
								</Button>
								<Button type="button" size="sm" onClick={handleCloseSheet}>
									ปิดหน้าต่าง
								</Button>
							</EmptyContent>
						</Empty>
					) : (
						<div className="flex flex-col gap-4">
							{filteredItems.map((item) => (
								<ImpactedAppointmentRowProvider
									key={item.appointment.appointmentId}
									item={item}
								>
									<ImpactedAppointmentCard />
								</ImpactedAppointmentRowProvider>
							))}
						</div>
					)}
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
