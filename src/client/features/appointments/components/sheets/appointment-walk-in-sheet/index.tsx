import { ClipboardPlus } from "lucide-react";
import { WalkInCaseProvider } from "#/client/features/appointments/contexts/appointment/walk-in-case.context";
import { WalkInRegistrationProvider } from "#/client/features/appointments/contexts/appointment/walk-in-registration.context";
import { useAppointmentWalkInSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-walk-in-sheet";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { AppointmentWalkInFooter } from "./appointment-walk-in-footer";
import { AppointmentWalkInIntakeForm } from "./appointment-walk-in-intake-form";
import { AppointmentWalkInPetSection } from "./appointment-walk-in-pet-section";

export function AppointmentWalkInSheet() {
	const { open, onOpenChange } = useAppointmentWalkInSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<WalkInCaseProvider>
					<WalkInRegistrationProvider>
						<AppSheetHeader className="gap-2 p-4 md:p-6">
							<div className="flex flex-wrap items-center gap-2 pr-8">
								<AppSheetTitle icon={ClipboardPlus}>
									เปิดเคส Walk-in ใหม่
								</AppSheetTitle>
							</div>
							<AppSheetDescription className="leading-relaxed">
								เลือกสัตว์เลี้ยงจากทะเบียน ลงทะเบียนใหม่ หรือกดรับเคสฉุกเฉินด่วน
								เพื่อเปิดนัดหมายวันนี้และเริ่มเวชระเบียนเข้าตรวจทันที
							</AppSheetDescription>
						</AppSheetHeader>

						<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6 md:px-6">
							<AppointmentWalkInPetSection />
							<AppointmentWalkInIntakeForm />
						</div>

						<AppointmentWalkInFooter />
					</WalkInRegistrationProvider>
				</WalkInCaseProvider>
			</AppSheetContent>
		</Sheet>
	);
}
