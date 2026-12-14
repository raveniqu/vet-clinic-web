import { lazy, Suspense } from "react";
import { EmergencyRegistrationTrigger } from "#/client/features/emergency-registrations/components/emergency-registration-trigger";
import { EmergencyRegistrationProvider } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { PetsCardView } from "../components/dashboard/pets-card-view";
import { PetsDeleteAlertDialog } from "../components/dashboard/pets-delete-alert-dialog";
import { PetsSummary } from "../components/dashboard/pets-summary";
import { PetsTableView } from "../components/dashboard/pets-table-view";
import { PetsToolbar } from "../components/dashboard/pets-toolbar";
import { AddNewPetTrigger } from "../components/form/add-new-pet-trigger";
import { PetOwnerCreateModal } from "../components/form/pet-owner-create-modal";
import { PetsRouteFormSync } from "../components/form/pets-route-form-sync";
import { PetDeleteProvider } from "../contexts/pet-delete.context";
import { PetFormProvider } from "../contexts/pet-form.context";
import { PetsDashboardProvider } from "../contexts/pets-dashboard.context";
import { usePetsScreen } from "../hooks/use-pets-screen";

const LazyEmergencyRegistrationDialog = lazy(() =>
	import(
		"#/client/features/emergency-registrations/components/emergency-registration-dialog"
	).then((module) => ({ default: module.EmergencyRegistrationDialog })),
);
const LazyPetFormSheet = lazy(() =>
	import("../components/form/pet-form-sheet").then((module) => ({
		default: module.PetFormSheet,
	})),
);

export function PetsScreen() {
	const { isMobile } = usePetsScreen();

	return (
		<PetsDashboardProvider>
			<EmergencyRegistrationProvider mode="standalone">
				<PetFormProvider>
					<PetDeleteProvider>
						<AppDashboardRoot className="mx-auto max-w-7xl lg:p-0">
							<AppDashboardHeader>
								<AppDashboardTitle>ทะเบียนสัตว์เลี้ยง</AppDashboardTitle>
								<AppDashboardDescription>
									รายการสัตว์เลี้ยงทั้งหมดในระบบ ดูประวัติการรักษา และจัดการข้อมูลสัตว์เลี้ยง
								</AppDashboardDescription>
								<AppDashboardActions>
									<EmergencyRegistrationTrigger />
									<AddNewPetTrigger />
								</AppDashboardActions>
							</AppDashboardHeader>
							<AppDashboardContent>
								<PetsSummary />
								<div className="col-span-full flex flex-col gap-6">
									<PetsToolbar />
									{isMobile ? <PetsCardView /> : <PetsTableView />}
								</div>
							</AppDashboardContent>
						</AppDashboardRoot>
						<PetsRouteFormSync />
						<Suspense fallback={null}>
							<LazyPetFormSheet />
							<LazyEmergencyRegistrationDialog />
						</Suspense>
						<PetOwnerCreateModal />
						<PetsDeleteAlertDialog />
					</PetDeleteProvider>
				</PetFormProvider>
			</EmergencyRegistrationProvider>
		</PetsDashboardProvider>
	);
}
