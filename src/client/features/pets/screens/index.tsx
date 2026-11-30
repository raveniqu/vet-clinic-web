import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { PetsCardView } from "../components/dashboard/pets-card-view";
import { PetsSearchInfo } from "../components/dashboard/pets-search-info";
import { PetsSummary } from "../components/dashboard/pets-summary";
import { PetsTableView } from "../components/dashboard/pets-table-view";
import { AddNewPetTrigger } from "../components/form/add-new-pet-trigger";
import { PetFormSheet } from "../components/form/pet-form-sheet";
import { PetOwnerCreateModal } from "../components/form/pet-owner-create-modal";
import { PetFormProvider } from "../contexts/pet-form.context";
import { usePetsScreen } from "../hooks/use-pets-screen";

export function PetsScreen() {
	const { isMobile } = usePetsScreen();
	return (
		<PetFormProvider>
			<AppDashboardRoot>
				<AppDashboardHeader>
					<AppDashboardTitle>ทะเบียนสัตว์เลี้ยง</AppDashboardTitle>
					<AppDashboardDescription>
						รายการสัตว์เลี้ยงทั้งหมดในระบบ ดูประวัติการรักษา และจัดการข้อมูลสัตว์เลี้ยง
					</AppDashboardDescription>
					<AppDashboardActions>
						<PetsSearchInfo />
						<AddNewPetTrigger />
					</AppDashboardActions>
				</AppDashboardHeader>
				<AppDashboardContent>
					<PetsSummary />
				</AppDashboardContent>
				<AppDashboardContent>
					{isMobile ? <PetsCardView /> : <PetsTableView />}
				</AppDashboardContent>
			</AppDashboardRoot>
			<PetFormSheet />
			<PetOwnerCreateModal />
		</PetFormProvider>
	);
}
