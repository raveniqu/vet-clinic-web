import { cn } from "cn";
import { ArrowLeft, ArrowRight, CalendarPlus } from "lucide-react";
import { useAppointmentNewSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-new-sheet";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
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
import { AppointmentNewSheetStep1 } from "./appointment-new-sheet-step-1";
import { AppointmentNewSheetStep2 } from "./appointment-new-sheet-step-2";
import { AppointmentNewSheetStep3 } from "./appointment-new-sheet-step-3";
import { AppointmentNewSheetStepsTrack } from "./appointment-new-sheet-steps-track";

export function AppointmentNewSheet() {
	const {
		isSidebarOpen,
		isMobile,
		open,
		formId,
		currentStep,
		isFirstStep,
		isLastStep,
		isSubmitting,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		confirmDiscardAndClose,
		handleSheetOpenChange,
		handleTryNextStep,
		goToPrevStep,
		handleCancelClick,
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
				<AppSheetContent className="flex h-full flex-col gap-0 p-0">
					<AppSheetHeader className="px-6 pt-6 pb-4">
						<AppSheetTitle icon={CalendarPlus}>สร้างนัดหมายใหม่</AppSheetTitle>
						<AppSheetDescription>
							เลือกสัตว์เลี้ยง กำหนดบริการ และตรวจสอบช่วงเวลาว่างของสัตวแพทย์แบบเรียลไทม์
						</AppSheetDescription>
						<AppointmentNewSheetStepsTrack />
					</AppSheetHeader>

					<form
						id={formId}
						className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 py-4"
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							handleConfirmSubmit();
						}}
					>
						{currentStep === 1 ? <AppointmentNewSheetStep1 /> : null}
						{currentStep === 2 ? <AppointmentNewSheetStep2 /> : null}
						{currentStep === 3 ? <AppointmentNewSheetStep3 /> : null}
					</form>

					<AppSheetFooter className="flex-row justify-between px-6 py-4">
						<Button
							type="button"
							variant="ghost"
							disabled={isSubmitting}
							onClick={handleCancelClick}
						>
							ยกเลิก
						</Button>
						{!isFirstStep ? (
							<Button
								type="button"
								variant="ghost"
								disabled={isSubmitting}
								className={`${BUTTON_TRANSLUCENT_HOVER} ml-auto`}
								onClick={() => goToPrevStep()}
							>
								<ArrowLeft />
								<span>ย้อนกลับ</span>
							</Button>
						) : null}
						{isLastStep ? (
							<Button type="submit" form={formId} disabled={isSubmitting}>
								<CalendarPlus />
								<span>{isSubmitting ? "กำลังสร้างนัดหมาย..." : "สร้างนัดหมาย"}</span>
							</Button>
						) : (
							<Button type="button" onClick={handleTryNextStep}>
								<span>ถัดไป</span>
								<ArrowRight />
							</Button>
						)}
					</AppSheetFooter>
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
