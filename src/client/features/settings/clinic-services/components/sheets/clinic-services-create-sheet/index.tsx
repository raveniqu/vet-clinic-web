import { FolderPlus } from "lucide-react";
import { ClinicServicesCreateDiscardDialog } from "#/client/features/settings/clinic-services/components/dialogs/clinic-services-create-discard-dialog";
import { ClinicServicesForm } from "#/client/features/settings/clinic-services/components/form/clinic-services-form";
import { ClinicServicesFormActions } from "#/client/features/settings/clinic-services/components/form/clinic-services-form-actions";
import { ClinicServicesStepIndicator } from "#/client/features/settings/clinic-services/components/form/clinic-services-step-indicator";
import { useClinicServicesCreateSheet } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-create-sheet";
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
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";

export function ClinicServicesCreateSheet() {
	const { isOpen, handleOpenCreate, handleSheetOpenChange, handleFormSubmit } =
		useClinicServicesCreateSheet();

	return (
		<>
			<Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
				<AppSheetTrigger
					render={
						<Button
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={handleOpenCreate}
						/>
					}
				>
					<FolderPlus data-icon="inline-start" aria-hidden="true" />
					<span>เพิ่มบริการ</span>
				</AppSheetTrigger>
				<AppSheetContent className="flex h-full flex-col gap-0 overflow-hidden p-0">
					<form onSubmit={handleFormSubmit} className="contents">
						<AppSheetHeader className="bg-background pr-12">
							<AppSheetTitle icon={FolderPlus}>เพิ่มบริการใหม่</AppSheetTitle>
							<AppSheetDescription className="text-sm leading-relaxed">
								กำหนดหมวดหมู่ เพิ่มบริการ และตั้งค่าราคาสำหรับใช้งานทั่วทั้งระบบ
							</AppSheetDescription>
						</AppSheetHeader>
						<ClinicServicesStepIndicator />
						<ClinicServicesForm />
						<Separator />
						<AppSheetFooter className="bg-background">
							<ClinicServicesFormActions />
						</AppSheetFooter>
					</form>
				</AppSheetContent>
			</Sheet>
			<ClinicServicesCreateDiscardDialog />
		</>
	);
}
