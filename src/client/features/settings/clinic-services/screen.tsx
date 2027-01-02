import { ClinicServicesContent } from "./components/content/clinic-services-content";
import { ClinicServicesCategoryFormDialog } from "./components/dialogs/clinic-services-category-form-dialog";
import { ClinicServicesCreateDialog } from "./components/dialogs/clinic-services-create-dialog";
import { ClinicServicesHeader } from "./components/headers/clinic-services-header";
import { ClinicServicesDetailSheet } from "./components/sheets/clinic-services-detail-sheet";
import { ClinicServicesCreateFormProvider } from "./contexts/clinic-services-create-form.context";
import { ClinicServicesDataProvider } from "./contexts/clinic-services-data.context";
import { ClinicServicesDetailEditStateProvider } from "./contexts/clinic-services-detail-edit-state.context";
import { ClinicServicesDialogsProvider } from "./contexts/clinic-services-dialogs.context";
import { ClinicServicesFilterProvider } from "./contexts/clinic-services-filter.context";
import { ClinicServicesSheetProvider } from "./contexts/clinic-services-sheet.context";

export function ClinicServicesScreen() {
	return (
		<ClinicServicesDataProvider>
			<ClinicServicesFilterProvider>
				<ClinicServicesDetailEditStateProvider>
					<ClinicServicesDialogsProvider>
						<ClinicServicesSheetProvider>
							<ClinicServicesCreateFormProvider>
								<div className="flex min-h-0 w-full flex-1 flex-col items-start gap-4 p-1 md:overflow-hidden">
									<ClinicServicesHeader />
									<ClinicServicesContent />
								</div>
								<ClinicServicesDetailSheet />
								<ClinicServicesCategoryFormDialog />
								<ClinicServicesCreateDialog />
							</ClinicServicesCreateFormProvider>
						</ClinicServicesSheetProvider>
					</ClinicServicesDialogsProvider>
				</ClinicServicesDetailEditStateProvider>
			</ClinicServicesFilterProvider>
		</ClinicServicesDataProvider>
	);
}
