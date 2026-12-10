import { AlertTriangle, CalendarCog, CalendarPlus, Check } from "lucide-react";
import { useAppointmentBookingSheet } from "#/client/features/appointments-old/hooks/use-appointment-booking-sheet";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { BookingAppointmentTypeSection } from "./booking-appointment-type-section";
import { BookingChannelSection } from "./booking-channel-section";
import { BookingNotesSection } from "./booking-notes-section";
import { BookingPetOwnerSection } from "./booking-pet-owner-section";
import { BookingScheduleVetSection } from "./booking-schedule-vet-section";
import { BookingServicesSection } from "./booking-services-section";

export function AppointmentBookingSheet() {
	const {
		isOpen,
		isEdit,
		sheetBodyRef,
		closeSheet,
		submitError,
		handleSubmit,
	} = useAppointmentBookingSheet();

	return (
		<Sheet
			open={isOpen}
			onOpenChange={(nextOpen) => {
				if (!nextOpen) closeSheet();
			}}
		>
			<AppSheetContent>
				<AppSheetHeader className="bg-transparent">
					<AppSheetTitle icon={isEdit ? CalendarCog : CalendarPlus}>
						<span>{isEdit ? "แก้ไขข้อมูลนัดหมาย" : "สร้างนัดหมายใหม่"}</span>
					</AppSheetTitle>
					<AppSheetDescription>
						{isEdit
							? "ปรับปรุงประเภทการนัด รายการบริการ สัตวแพทย์ผู้ตรวจ หรือหมายเหตุภายในคลินิก"
							: "เลือกสัตว์เลี้ยง กำหนดบริการ และตรวจสอบช่วงเวลาว่างของสัตวแพทย์แบบเรียลไทม์"}
					</AppSheetDescription>
				</AppSheetHeader>

				<div
					ref={sheetBodyRef}
					className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 sm:px-6"
				>
					{submitError ? (
						<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
							<AlertTriangle className="size-4" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								ไม่สามารถบันทึกนัดหมายได้
							</AlertTitle>
							<AlertDescription className="text-sm leading-relaxed">
								{submitError}
							</AlertDescription>
						</Alert>
					) : null}

					<BookingPetOwnerSection />
					<BookingChannelSection />
					<BookingAppointmentTypeSection />
					<BookingServicesSection />
					<BookingScheduleVetSection />
					<BookingNotesSection />
				</div>

				<div className="flex flex-wrap items-center justify-end gap-2 px-4 py-4 sm:px-6">
					<Button type="button" variant="outline" onClick={closeSheet}>
						ยกเลิก
					</Button>
					<Button type="button" onClick={handleSubmit}>
						<Check data-icon="inline-start" aria-hidden="true" />
						<span>{isEdit ? "บันทึกการแก้ไข" : "สร้างนัดหมาย"}</span>
					</Button>
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
