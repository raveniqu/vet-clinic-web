import { lazy, Suspense } from "react";
import { EmergencyRegistrationTrigger } from "#/client/features/emergency-registrations/components/emergency-registration-trigger";
import { EmergencyRegistrationProvider } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { OwnersDeleteAlertDialog } from "../components/dashboard/owners-delete-alert-dialog";
import { OwnersMobileView } from "../components/dashboard/owners-mobile-view";
import { OwnersNewCustomers } from "../components/dashboard/owners-new-customers";
import { OwnersRecentVisits } from "../components/dashboard/owners-recent-visits";
import { OwnersTableView } from "../components/dashboard/owners-table-view";
import { OwnersToolbar } from "../components/dashboard/owners-toolbar";
import { OwnersTotalCustomers } from "../components/dashboard/owners-total-customers";
import { OwnerAddNewTrigger } from "../components/form/owner-add-new-trigger";
import { OwnersRouteFormSync } from "../components/form/owners-route-form-sync";
import { OwnerDeleteProvider } from "../contexts/owner-delete.context";
import { OwnerFormProvider } from "../contexts/owner-form.context";
import { OwnersDashboardProvider } from "../contexts/owners-dashboard.context";
import { useOwnersScreen } from "../hooks/use-owners-screen";

const LazyEmergencyRegistrationDialog = lazy(() =>
	import(
		"#/client/features/emergency-registrations/components/emergency-registration-dialog"
	).then((module) => ({ default: module.EmergencyRegistrationDialog })),
);
const LazyOwnerFormSheet = lazy(() =>
	import("../components/form/owner-form-sheet").then((module) => ({
		default: module.OwnerFormSheet,
	})),
);
const LazyPetFormSheet = lazy(() =>
	import("#/client/features/pets/components/form/pet-form-sheet").then(
		(module) => ({ default: module.PetFormSheet }),
	),
);

export function OwnersScreen() {
	const { isMobile } = useOwnersScreen();

	return (
		<OwnersDashboardProvider>
			<EmergencyRegistrationProvider mode="standalone">
				<OwnerFormProvider>
					<OwnerDeleteProvider>
						<PetFormProvider>
							<AppDashboardRoot className="mx-auto max-w-7xl lg:p-0">
								<AppDashboardHeader>
									<AppDashboardTitle>ข้อมูลเจ้าของสัตว์เลี้ยง</AppDashboardTitle>
									<AppDashboardDescription>
										จัดการประวัติเจ้าของสัตว์เลี้ยง ค้นหา แก้ไขข้อมูล และสถานะความยินยอม PDPA
									</AppDashboardDescription>
									<AppDashboardActions>
										<EmergencyRegistrationTrigger />
										<OwnerAddNewTrigger />
									</AppDashboardActions>
								</AppDashboardHeader>
								<AppDashboardContent>
									<div className="col-span-full flex flex-col gap-x-4 gap-y-6 xl:col-span-8">
										<OwnersToolbar />
										{isMobile ? <OwnersMobileView /> : <OwnersTableView />}
									</div>
									<div className="col-span-full flex flex-col gap-x-4 gap-y-6 xl:col-span-4">
										<OwnersTotalCustomers />
										<OwnersNewCustomers />
										<OwnersRecentVisits />
									</div>
								</AppDashboardContent>
							</AppDashboardRoot>
							<OwnersRouteFormSync />
							<Suspense fallback={null}>
								<LazyOwnerFormSheet />
								<LazyEmergencyRegistrationDialog />
								<LazyPetFormSheet />
							</Suspense>
							<OwnersDeleteAlertDialog />
						</PetFormProvider>
					</OwnerDeleteProvider>
				</OwnerFormProvider>
			</EmergencyRegistrationProvider>
		</OwnersDashboardProvider>
	);
}
