import {
	Calendar,
	CircleUserRound,
	PawPrint,
	Receipt,
	Undo2,
} from "lucide-react";
import { PetFormSheet } from "#/client/features/pets/components/form/pet-form-sheet";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import {
	AppDashboardContent,
	AppDashboardFooter,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { AppButtonLink } from "#/client/shared/components/app-link";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/client/shared/shadcn/components/ui/tabs";
import { OwnersDeleteAlertDialog } from "../components/dashboard/owners-delete-alert-dialog";
import { OwnerAppointments } from "../components/details/owner-appointments";
import { OwnerBillingRecords } from "../components/details/owner-billing-records";
import { OwnerDetailsHeader } from "../components/details/owner-details-header";
import { OwnerGeneralInfo } from "../components/details/owner-general-info";
import { OwnerPetsOwned } from "../components/details/owner-pets-owned";
import { OwnerFormSheet } from "../components/form/owner-form-sheet";
import { OwnerDeleteProvider } from "../contexts/owner-delete.context";
import { OwnerFormProvider } from "../contexts/owner-form.context";
import { useOwnerDetailsScreen } from "../hooks/use-owner-details-screen";

export function OwnerDetailsScreen() {
	const { isMobile, activeTab, handleTabChange } = useOwnerDetailsScreen();

	return (
		<OwnerFormProvider>
			<OwnerDeleteProvider>
				<PetFormProvider>
					<AppDashboardRoot className="mx-auto max-w-7xl pt-0!">
						<OwnerDetailsHeader />
						<AppDashboardContent>
							<Tabs
								value={activeTab}
								onValueChange={handleTabChange}
								className="col-span-full gap-4"
							>
								<TabsList
									variant="line"
									className="w-full gap-2 overflow-x-auto **:after:bg-primary **:aria-selected:text-primary md:w-fit"
								>
									<TabsTrigger value="general-info">
										<CircleUserRound aria-hidden="true" />
										<span>ข้อมูลทั่วไป</span>
									</TabsTrigger>
									<TabsTrigger value="pets-owned">
										<PawPrint aria-hidden="true" />
										<span>สัตว์เลี้ยง</span>
									</TabsTrigger>
									<TabsTrigger value="appointments">
										<Calendar aria-hidden="true" />
										<span>นัดหมาย</span>
									</TabsTrigger>
									<TabsTrigger value="billing-records">
										<Receipt aria-hidden="true" />
										<span>การชำระเงิน</span>
									</TabsTrigger>
								</TabsList>
								<TabsContent value="general-info">
									{activeTab === "general-info" ? <OwnerGeneralInfo /> : null}
								</TabsContent>
								<TabsContent value="pets-owned">
									{activeTab === "pets-owned" ? <OwnerPetsOwned /> : null}
								</TabsContent>
								<TabsContent value="appointments">
									{activeTab === "appointments" ? <OwnerAppointments /> : null}
								</TabsContent>
								<TabsContent value="billing-records">
									{activeTab === "billing-records" ? (
										<OwnerBillingRecords />
									) : null}
								</TabsContent>
							</Tabs>
						</AppDashboardContent>
						{isMobile ? (
							<AppDashboardFooter className="mt-auto">
								<AppButtonLink
									to="/owners"
									size="sm"
									variant="outline"
									className="w-full sm:w-fit"
								>
									<Undo2 aria-hidden="true" />
									<span>กลับไปหน้ารายชื่อเจ้าของ</span>
								</AppButtonLink>
							</AppDashboardFooter>
						) : null}
					</AppDashboardRoot>
					<OwnerFormSheet />
					<OwnersDeleteAlertDialog />
					<PetFormSheet />
				</PetFormProvider>
			</OwnerDeleteProvider>
		</OwnerFormProvider>
	);
}
