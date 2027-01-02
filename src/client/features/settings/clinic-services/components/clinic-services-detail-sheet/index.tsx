import { useClinicServicesDetailSheet } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-sheet";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { ClinicServicesCategoryDeleteDialog } from "../clinic-services-category-delete-dialog";
import { ClinicServicesCategoryFormView } from "../clinic-services-category-form-view";
import { ClinicServicesDetailDiscardDialog } from "../clinic-services-detail-discard-dialog";
import { ClinicServicesPriceEditDialog } from "../clinic-services-price-edit-dialog";
import { ClinicServicesServiceActivateDialog } from "../clinic-services-service-activate-dialog";
import { ClinicServicesServiceDetailView } from "../clinic-services-service-detail-view";
import { ClinicServicesDetailSheetFooter } from "./clinic-services-detail-sheet-footer";
import { ClinicServicesDetailSheetHeader } from "./clinic-services-detail-sheet-header";
import { ClinicServicesCategorySheetView } from "./clinic-services-detail-sheet-view";

export function ClinicServicesDetailSheet() {
	const { sheetOpen, currentView, isInlineCategoryEditing, onOpenChange } =
		useClinicServicesDetailSheet();

	return (
		<>
			<Sheet open={sheetOpen} onOpenChange={onOpenChange}>
				<AppSheetContent
					className="flex h-full flex-col gap-0 overflow-hidden p-0"
					showCloseButton={false}
				>
					<ClinicServicesDetailSheetHeader />

					<div
						inert={isInlineCategoryEditing}
						className={
							isInlineCategoryEditing
								? "min-h-0 flex-1 overflow-y-auto p-4 opacity-50 transition-opacity md:p-6"
								: "min-h-0 flex-1 overflow-y-auto p-4 transition-opacity md:p-6"
						}
					>
						{currentView?.kind === "category-services" && (
							<ClinicServicesCategorySheetView />
						)}
						{currentView?.kind === "service-detail" && (
							<ClinicServicesServiceDetailView />
						)}
						{currentView?.kind === "category-create" && (
							<ClinicServicesCategoryFormView />
						)}
					</div>

					<ClinicServicesDetailSheetFooter />
				</AppSheetContent>
			</Sheet>
			<ClinicServicesCategoryDeleteDialog />
			<ClinicServicesDetailDiscardDialog />
			<ClinicServicesPriceEditDialog />
			<ClinicServicesServiceActivateDialog />
		</>
	);
}
