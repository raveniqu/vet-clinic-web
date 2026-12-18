import { FolderPlus } from "lucide-react";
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
import { ClinicServicesForm } from "./clinic-services-form";
import { ClinicServicesFormActions } from "./clinic-services-form-actions";

export function ClinicServicesHeaderActions() {
	return (
		<Sheet>
			<AppSheetTrigger
				render={
					<Button
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					/>
				}
			>
				<FolderPlus />
				<span>เพิ่มบริการ</span>
			</AppSheetTrigger>
			<AppSheetContent>
				<AppSheetHeader>
					<AppSheetTitle icon={FolderPlus}>เพิ่มบริการใหม่</AppSheetTitle>
					<AppSheetDescription>
						กำหนดหมวดหมู่ เพิ่มบริการ และตั้งค่าราคาสำหรับบริการที่ใช้ทั่วทั้งระบบ
					</AppSheetDescription>
				</AppSheetHeader>
				<ClinicServicesForm />
				<AppSheetFooter>
					<ClinicServicesFormActions />
				</AppSheetFooter>
			</AppSheetContent>
		</Sheet>
	);
}
