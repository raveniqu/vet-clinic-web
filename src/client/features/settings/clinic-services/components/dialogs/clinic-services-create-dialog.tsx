import { FolderPlus } from "lucide-react";
import { ClinicServicesForm } from "#/client/features/settings/clinic-services/components/form/clinic-services-form";
import { ClinicServicesFormActions } from "#/client/features/settings/clinic-services/components/form/clinic-services-form-actions";
import { useClinicServicesCreateDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-create-dialog";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppStepIndicator } from "#/client/shared/components/app-step-indicator";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";

export function ClinicServicesCreateDialog() {
	const {
		isDialogOpen,
		selectedCategoryName,
		steps,
		currentStep,
		goToStep,
		handleDialogOpenChange,
		handleFormSubmit,
	} = useClinicServicesCreateDialog();

	return (
		<Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
			<DialogContent className="flex max-h-[90vh] w-full! max-w-2xl! flex-col gap-0 overflow-hidden bg-secondary p-0">
				<form className="contents" noValidate onSubmit={handleFormSubmit}>
					<DialogHeader className="gap-2 px-6 pt-6 pb-4 text-left">
						<div className="flex flex-wrap items-center gap-2">
							<DialogTitle className="flex items-center gap-2 text-base leading-snug sm:text-lg">
								<FolderPlus
									className="size-4 shrink-0 text-primary"
									aria-hidden="true"
								/>
								<span>เพิ่มบริการใหม่</span>
							</DialogTitle>
							{selectedCategoryName && (
								<GhostBadge>{selectedCategoryName}</GhostBadge>
							)}
						</div>
						<DialogDescription className="text-sm leading-relaxed">
							กำหนดหมวดหมู่ เพิ่มบริการ และตั้งค่าราคาสำหรับใช้งานทั่วทั้งระบบ
						</DialogDescription>
					</DialogHeader>

					<div className="flex flex-col px-6 py-2">
						<AppStepIndicator
							ariaLabel="ขั้นตอนการเพิ่มบริการใหม่"
							steps={steps}
							currentStep={currentStep}
							isEdit={false}
							onGoToStep={goToStep}
						/>
					</div>

					<ClinicServicesForm />

					<DialogFooter className="bg-card/50 p-4">
						<ClinicServicesFormActions />
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
