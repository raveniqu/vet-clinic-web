import {
	BookOpenText,
	Gauge,
	PawPrint,
	TriangleAlert,
	Undo2,
} from "lucide-react";
import { lazy, Suspense } from "react";
import { PetAllergyRecordsProvider } from "#/client/features/pets/contexts/pet-allergy-records.context";
import { PetDeleteProvider } from "#/client/features/pets/contexts/pet-delete.context";
import { PetFormProvider } from "#/client/features/pets/contexts/pet-form.context";
import { PetGeneralInfoProvider } from "#/client/features/pets/contexts/pet-general-info.context";
import { PetVaccineBookProvider } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import {
	AppDashboardContent,
	AppDashboardFooter,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/client/shared/shadcn/components/ui/tabs";
import { PetsDeleteAlertDialog } from "../components/dashboard/pets-delete-alert-dialog";
import { PetAllergyRecords } from "../components/details/pet-allergy-records";
import { PetGeneralInfo } from "../components/details/pet-general-info";
import { PetDetailsHeader } from "../components/details/pet-header";
import { PetVaccineBook } from "../components/details/pet-vaccine-book";
import { PetWeightRecord } from "../components/details/pet-weight-record";
import { PetOwnerCreateModal } from "../components/form/pet-owner-create-modal";
import { usePetDetailsScreen } from "../hooks/use-pet-details-screen";

const LazyPetWeightHistoryChart = lazy(() =>
	import("../components/details/pet-weight-history-chart").then((module) => ({
		default: module.PetWeightHistoryChart,
	})),
);
const LazyPetFormSheet = lazy(() =>
	import("../components/form/pet-form-sheet").then((module) => ({
		default: module.PetFormSheet,
	})),
);

export function PetDetailsScreen() {
	const { isMobile, activeTab, handleTabChange } = usePetDetailsScreen();

	return (
		<PetDeleteProvider>
			<PetGeneralInfoProvider>
				<PetFormProvider>
					<AppDashboardRoot>
						<PetDetailsHeader />
						<AppDashboardContent>
							<Tabs
								value={activeTab}
								onValueChange={handleTabChange}
								className="col-span-full"
							>
								<TabsList
									variant="line"
									className="w-full gap-2 overflow-x-auto **:after:bg-primary **:aria-selected:text-primary md:w-fit"
								>
									<TabsTrigger value="weight-history">
										<Gauge aria-hidden="true" />
										<span>ชั่งน้ำหนัก</span>
									</TabsTrigger>
									<TabsTrigger value="vaccine-book">
										<BookOpenText aria-hidden="true" />
										<span>สมุดวัคซีน</span>
									</TabsTrigger>
									<TabsTrigger value="allergies">
										<TriangleAlert aria-hidden="true" />
										<span>แพ้ยา/โรคเรื้อรัง</span>
									</TabsTrigger>
									<TabsTrigger value="general-info">
										<PawPrint aria-hidden="true" />
										<span>ข้อมูลทั่วไป</span>
									</TabsTrigger>
								</TabsList>
								<TabsContent
									value="weight-history"
									className="grid grid-cols-1 gap-4 pt-4 lg:grid-cols-12"
								>
									{activeTab === "weight-history" ? (
										<>
											<Suspense
												fallback={
													<Skeleton className="col-span-full h-64 w-full rounded-2xl sm:h-72 lg:col-span-7" />
												}
											>
												<LazyPetWeightHistoryChart />
											</Suspense>
											<PetWeightRecord />
										</>
									) : null}
								</TabsContent>
								<TabsContent value="vaccine-book">
									{activeTab === "vaccine-book" ? (
										<PetVaccineBookProvider>
											<PetVaccineBook />
										</PetVaccineBookProvider>
									) : null}
								</TabsContent>
								<TabsContent value="allergies">
									{activeTab === "allergies" ? (
										<PetAllergyRecordsProvider>
											<PetAllergyRecords />
										</PetAllergyRecordsProvider>
									) : null}
								</TabsContent>
								<TabsContent value="general-info">
									{activeTab === "general-info" ? <PetGeneralInfo /> : null}
								</TabsContent>
							</Tabs>
						</AppDashboardContent>
						{isMobile ? (
							<AppDashboardFooter className="fixed bottom-4 mt-auto w-fit bg-background!">
								<AppButtonLink
									to="/pets"
									size="xs"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									<Undo2 aria-hidden="true" />
									<span>กลับไปหน้าสัตว์เลี้ยง</span>
								</AppButtonLink>
							</AppDashboardFooter>
						) : null}
					</AppDashboardRoot>
					<Suspense fallback={null}>
						<LazyPetFormSheet />
					</Suspense>
					<PetOwnerCreateModal />
					<PetsDeleteAlertDialog />
				</PetFormProvider>
			</PetGeneralInfoProvider>
		</PetDeleteProvider>
	);
}
