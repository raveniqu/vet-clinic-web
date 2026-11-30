import {
	BookOpenText,
	Gauge,
	PawPrint,
	TriangleAlert,
	Undo2,
} from "lucide-react";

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
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { PetDetailsHeader } from "../components/dashboard/pet-details-header";
import { PetWeightHistoryChart } from "../components/dashboard/pet-weight-history-chart";
import { PetWeightRecord } from "../components/dashboard/pet-weight-record";

export function PetDetailsScreen() {
	const isMobile = useIsMobile();

	return (
		<AppDashboardRoot>
			<PetDetailsHeader />
			<AppDashboardContent>
				<Tabs defaultValue="general-info" className="col-span-full">
					<TabsList
						variant="line"
						className="w-full overflow-x-auto **:after:bg-primary **:aria-selected:text-primary md:w-fit"
					>
						<TabsTrigger value="vaccine-book">
							<BookOpenText />
							<span>สมุดวัคซีน</span>
						</TabsTrigger>
						<TabsTrigger value="weight-history">
							<Gauge />
							<span>ประวัติน้ำหนัก</span>
						</TabsTrigger>
						<TabsTrigger value="allergies">
							<TriangleAlert />
							<span>แพ้ยา/โรคเรื้อรัง</span>
						</TabsTrigger>
						<TabsTrigger value="general-info">
							<PawPrint />
							<span>ข้อมูลทั่วไป</span>
						</TabsTrigger>
					</TabsList>
					<TabsContent value="general-info"></TabsContent>
					<TabsContent
						value="weight-history"
						className="grid grid-cols-1 gap-4 pt-4 lg:grid-cols-2"
					>
						<PetWeightHistoryChart />
						<PetWeightRecord />
					</TabsContent>
					<TabsContent value="vaccine-book"></TabsContent>
				</Tabs>
			</AppDashboardContent>
			{isMobile ? (
				<AppDashboardFooter className="mt-auto">
					<AppButtonLink to="/pets" size="sm" variant="outline">
						<Undo2 aria-hidden="true" />
						<span>กลับไปหน้าสัตว์เลี้ยง</span>
					</AppButtonLink>
				</AppDashboardFooter>
			) : null}
		</AppDashboardRoot>
	);
}
