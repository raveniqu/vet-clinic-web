import { cn } from "cn";
import { ArrowLeft, ArrowRight, CalendarPlus } from "lucide-react";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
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
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { AppointmentNewSheetStep1 } from "./appointment-new-sheet-step-1";
import { AppointmentNewSheetStep2 } from "./appointment-new-sheet-step-2";
import { AppointmentNewSheetStep3 } from "./appointment-new-sheet-step-3";
import { AppointmentNewSheetStepsTrack } from "./appointment-new-sheet-steps-track";

export function AppointmentNewSheet() {
	const { open: isSidebarOpen } = useSidebar();
	const isMobile = useIsMobile();

	const {
		currentStep,
		isFirstStep,
		isLastStep,
		open,
		setOpen,
		goToNextStep,
		goToPrevStep,
		resetAndClose,
	} = useAppointmentNewSheetContext();

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<AppSheetTrigger
				render={
					<Button
						variant="default"
						size={isMobile ? "icon-sm" : isSidebarOpen ? "icon" : "default"}
						className={cn("md:min-w-38", {
							"gap-1.5 md:min-w-0 lg:min-w-38": isSidebarOpen,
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
				<AppSheetHeader>
					<AppSheetTitle icon={CalendarPlus}>สร้างนัดหมายใหม่</AppSheetTitle>
					<AppSheetDescription>
						เลือกสัตว์เลี้ยง กำหนดบริการ และตรวจสอบช่วงเวลาว่างของสัตวแพทย์แบบเรียลไทม์
					</AppSheetDescription>
					<AppointmentNewSheetStepsTrack />
				</AppSheetHeader>

				<div className="flex flex-col gap-3 px-6">
					{currentStep === 1 ? <AppointmentNewSheetStep1 /> : null}
					{currentStep === 2 ? <AppointmentNewSheetStep2 /> : null}
					{currentStep === 3 ? <AppointmentNewSheetStep3 /> : null}
				</div>

				<AppSheetFooter className="flex-row justify-between">
					<Button variant="ghost" onClick={() => resetAndClose()}>
						ยกเลิก
					</Button>
					{!isFirstStep ? (
						<Button
							variant="ghost"
							className={`${BUTTON_TRANSLUCENT_HOVER} ml-auto`}
							onClick={() => goToPrevStep()}
						>
							<ArrowLeft />
							<span>ย้อนกลับ</span>
						</Button>
					) : null}
					{isLastStep ? (
						<Button onClick={() => resetAndClose()}>
							<CalendarPlus />
							<span>สร้างนัดหมาย</span>
						</Button>
					) : (
						<Button onClick={() => goToNextStep()}>
							<span>ถัดไป</span>
							<ArrowRight />
						</Button>
					)}
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
