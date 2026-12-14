import { BellRing, ShieldPlus, Stethoscope } from "lucide-react";
import { AppointmentRecallCloseDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-recall-close-dialog";
import { AppointmentRecallContactDialog } from "#/client/features/appointments/components/appointment/dialogs/appointment-recall-contact-dialog";
import { useAppointmentRecallSheet } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-sheet";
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
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";
import { AppointmentRecallListBody } from "./appointment-recall-list-body";
import { AppointmentRecallSheetFooter } from "./appointment-recall-sheet-footer";

export function AppointmentRecallSheetShell() {
	const { isOpen, handleSheetOpenChange, activeTab, handleTabChange } =
		useAppointmentRecallSheet();

	return (
		<Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
			<AppSheetContent className="flex h-full flex-col gap-0 p-0">
				<Tabs
					value={activeTab}
					onValueChange={handleTabChange}
					className="flex min-h-0 flex-1 flex-col gap-0"
				>
					<AppSheetHeader className="gap-4 px-4 pt-6 pb-4 sm:px-6">
						<div className="flex flex-col gap-1 pr-8">
							<AppSheetTitle icon={BellRing}>
								ติดตามอาการ &amp; วัคซีน
							</AppSheetTitle>
							<AppSheetDescription>
								รายการติดตามผลหลังตรวจและแผนวัคซีนหรือป้องกันปรสิตที่ถึงกำหนดติดต่อหรือลงนัดหมาย
							</AppSheetDescription>
						</div>

						<AppTabsList className="w-full">
							<AppTabsTrigger value="FOLLOW_UPS" className="flex-1 gap-2">
								<Stethoscope className="size-4" aria-hidden="true" />
								<span>ติดตามผลตรวจ</span>
							</AppTabsTrigger>

							<AppTabsTrigger value="VACCINE_PLANS" className="flex-1 gap-2">
								<ShieldPlus className="size-4" aria-hidden="true" />
								<span>วัคซีนและปรสิต</span>
							</AppTabsTrigger>
						</AppTabsList>
					</AppSheetHeader>

					<Separator />

					<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
						<AppointmentRecallListBody />
					</div>

					<Separator />

					<AppointmentRecallSheetFooter />
				</Tabs>

				<AppointmentRecallContactDialog />
				<AppointmentRecallCloseDialog />
			</AppSheetContent>
		</Sheet>
	);
}
