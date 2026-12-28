import { cn } from "cn";
import { CalendarPlus } from "lucide-react";
import { useAppointmentNewSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-new-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetFooter,
	AppSheetHeader,
	AppSheetTitle,
	AppSheetTrigger,
} from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { AppointmentFormActions } from "./appointment-form-actions";
import { AppointmentFormBody } from "./appointment-form-body";
import { AppointmentNewSheetStepsTrack } from "./appointment-new-sheet-steps-track";

export function AppointmentNewSheet() {
	const {
		isSidebarOpen,
		isMobile,
		open,
		formId,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		handleSheetOpenChange,
		handleConfirmSubmit,
	} = useAppointmentNewSheet();

	return (
		<>
			<Sheet open={open} onOpenChange={handleSheetOpenChange}>
				<AppSheetTrigger
					render={
						<Button
							variant="default"
							size={isMobile ? "icon-sm" : isSidebarOpen ? "icon" : "default"}
							className={cn("md:min-w-38", {
								"gap-2 md:min-w-0 lg:min-w-38": isSidebarOpen,
							})}
						/>
					}
				>
					<CalendarPlus />
					<span
						className={cn("sr-only md:not-sr-only", {
							"md:sr-only lg:not-sr-only": isSidebarOpen,
						})}
					>
						สร้างนัดหมายใหม่
					</span>
				</AppSheetTrigger>
				<AppSheetContent>
					<form
						id={formId}
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							handleConfirmSubmit();
						}}
						className="contents"
					>
						<AppSheetHeader className="hidden md:flex">
							<div className="flex flex-wrap items-center gap-2">
								<AppSheetTitle icon={CalendarPlus}>สร้างนัดหมายใหม่</AppSheetTitle>
							</div>
							<AppSheetDescription>
								เลือกสัตว์เลี้ยง กำหนดบริการ และตรวจสอบช่วงเวลาว่างของสัตวแพทย์แบบเรียลไทม์
							</AppSheetDescription>
						</AppSheetHeader>

						<div className="flex flex-col p-4">
							<AppointmentNewSheetStepsTrack />
						</div>

						<div className="flex-1 overflow-y-auto p-6">
							<AppointmentFormBody />
						</div>

						<AppSheetFooter>
							<AppointmentFormActions />
						</AppSheetFooter>
					</form>
				</AppSheetContent>
			</Sheet>

			<AppConfirmDialog
				open={isDiscardDialogOpen}
				onOpenChange={setIsDiscardDialogOpen}
				title="ต้องการละทิ้งข้อมูลการสร้างนัดหมายหรือไม่?"
				description="ข้อมูลที่กรอกไว้ในแบบฟอร์มนัดหมายนี้จะไม่ถูกบันทึก"
				confirmLabel="ละทิ้งข้อมูล"
				cancelLabel="กรอกต่อ"
				variant="destructive"
				onConfirm={confirmDiscardAndClose}
			/>
		</>
	);
}
