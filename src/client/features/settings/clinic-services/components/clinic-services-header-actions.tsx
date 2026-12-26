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
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { useClinicServicesHeaderActions } from "../hooks/use-clinic-services-header-actions";
import { ClinicServicesCreateDiscardDialog } from "./clinic-services-create-discard-dialog";
import { ClinicServicesForm } from "./clinic-services-form";
import { ClinicServicesFormActions } from "./clinic-services-form-actions";
import { ClinicServicesStepIndicator } from "./clinic-services-step-indicator";

export function ClinicServicesHeaderActions() {
	const {
		isOpen,
		isCreateCategoryMode,
		handleOpenCreate,
		handleSheetOpenChange,
		handleFormSubmit,
	} = useClinicServicesHeaderActions();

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
					{isCreateCategoryMode ? (
						<div className="contents">
							<AppSheetHeader className="bg-background pr-12">
								<AppSheetTitle icon={FolderPlus}>เพิ่มบริการใหม่</AppSheetTitle>
								<AppSheetDescription className="text-sm leading-relaxed">
									สร้างหมวดหมู่ย่อยใหม่เพื่อใช้จัดกลุ่มบริการในขั้นตอนที่ 1
								</AppSheetDescription>
							</AppSheetHeader>
							<Separator />
							<ClinicServicesForm />
							<Separator />
							<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-2 bg-background">
								<ClinicServicesFormActions />
							</AppSheetFooter>
						</div>
					) : (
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
					)}
				</AppSheetContent>
			</Sheet>
			<ClinicServicesCreateDiscardDialog />
		</>
	);
}
