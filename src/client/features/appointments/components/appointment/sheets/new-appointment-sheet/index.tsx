import { ArrowLeft, ArrowRight, CalendarPlus } from "lucide-react";
import { useNewAppointmentSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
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
import { NewAppointmentSheetStep1 } from "./new-appointment-sheet-step-1";
import { NewAppointmentSheetStep2 } from "./new-appointment-sheet-step-2";
import { NewAppointmentSheetStep3 } from "./new-appointment-sheet-step-3";
import { NewAppointmentSheetStepsTrack } from "./new-appointment-sheet-steps-track";

export function NewAppointmentSheet() {
	const {
		currentStep,
		isFirstStep,
		isLastStep,
		open,
		setOpen,
		goToNextStep,
		goToPrevStep,
		resetAndClose,
	} = useNewAppointmentSheetContext();

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<AppSheetTrigger
				render={<Button variant="default" className="min-w-38" />}
			>
				<CalendarPlus />
				<span>สร้างนัดหมายใหม่</span>
			</AppSheetTrigger>
			<AppSheetContent>
				<AppSheetHeader>
					<AppSheetTitle icon={CalendarPlus}>สร้างนัดหมายใหม่</AppSheetTitle>
					<AppSheetDescription>
						เลือกสัตว์เลี้ยง กำหนดบริการ และตรวจสอบช่วงเวลาว่างของสัตวแพทย์แบบเรียลไทม์
					</AppSheetDescription>
					<NewAppointmentSheetStepsTrack />
				</AppSheetHeader>

				<div className="flex flex-col gap-3 px-6">
					{currentStep === 1 ? <NewAppointmentSheetStep1 /> : null}
					{currentStep === 2 ? <NewAppointmentSheetStep2 /> : null}
					{currentStep === 3 ? <NewAppointmentSheetStep3 /> : null}
				</div>

				<AppSheetFooter className="flex-row justify-between">
					<Button variant="ghost" onClick={() => resetAndClose()}>
						ยกเลิก
					</Button>
					{!isFirstStep ? (
						<Button
							variant="ghost"
							className={`${BUTTON_TRANSLUCENT_CLASSNAME} ml-auto`}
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
