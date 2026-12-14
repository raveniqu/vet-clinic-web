import { CalendarPlus, ClockAlert, ListChecks } from "lucide-react";
import { useAppointmentScheduleExceptionSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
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
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { AppointmentScheduleExceptionCreateForm } from "./appointment-schedule-exception-create-form";
import { AppointmentScheduleExceptionListTab } from "./appointment-schedule-exception-list-tab";
import { AppointmentScheduleExceptionSheetFooter } from "./appointment-schedule-exception-sheet-footer";

export function AppointmentScheduleExceptionSheetShell() {
	const {
		isOpen,
		activeTab,
		activeCount,
		handleOpenChange,
		handleTabChange,
		isConfirmCancelOpen,
		confirmCancelTitle,
		confirmCancelDescription,
		isCancellingException,
		handleConfirmDialogOpenChange,
		confirmCancelException,
	} = useAppointmentScheduleExceptionSheet();

	return (
		<>
			<Sheet open={isOpen} onOpenChange={handleOpenChange}>
				<AppSheetContent className="flex h-full flex-col gap-0 p-0">
					<Tabs
						value={activeTab}
						onValueChange={handleTabChange}
						className="flex min-h-0 flex-1 flex-col gap-0"
					>
						<AppSheetHeader className="gap-4 px-4 pt-6 pb-4 sm:px-6">
							<div className="flex flex-col gap-1 pr-8">
								<AppSheetTitle icon={ClockAlert}>
									จัดการช่วงเวลาพิเศษสัตวแพทย์
								</AppSheetTitle>
								<AppSheetDescription>
									กำหนดช่วงกันเวลาผ่าตัด พัก หรือเปิดรับนัดพิเศษนอกเวรปกติ
									พร้อมตรวจสอบนัดหมายและวันลาล่วงหน้าอัตโนมัติ
								</AppSheetDescription>
							</div>

							<AppTabsList className="w-full">
								<AppTabsTrigger value="list" className="flex-1 gap-2">
									<ListChecks className="size-4" aria-hidden="true" />
									<span>รายการจัดการ</span>
									<Badge variant="secondary" className="tabular-nums">
										{activeCount}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger value="create" className="flex-1 gap-2">
									<CalendarPlus className="size-4" aria-hidden="true" />
									<span>เพิ่มช่วงเวลาพิเศษ</span>
								</AppTabsTrigger>
							</AppTabsList>
						</AppSheetHeader>

						<Separator />

						<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
							<TabsContent value="list" className="mt-0">
								<AppointmentScheduleExceptionListTab />
							</TabsContent>
							<TabsContent value="create" className="mt-0">
								<AppointmentScheduleExceptionCreateForm />
							</TabsContent>
						</div>

						<Separator />

						<AppointmentScheduleExceptionSheetFooter />
					</Tabs>
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isConfirmCancelOpen}
				onOpenChange={handleConfirmDialogOpenChange}
				title={confirmCancelTitle}
				description={confirmCancelDescription}
				confirmLabel="ยืนยันยกเลิกช่วงเวลานี้"
				cancelLabel="เก็บไว้เหมือนเดิม"
				variant="destructive"
				isPending={isCancellingException}
				onConfirm={confirmCancelException}
			/>
		</>
	);
}
