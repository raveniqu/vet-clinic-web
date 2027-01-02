import { FolderTree, HandCoins } from "lucide-react";
import { ClinicServicesServiceEditFormProvider } from "#/client/features/settings/clinic-services/contexts/clinic-services-service-edit-form.context";
import { useClinicServicesServiceDetailView } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-detail-view";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { ClinicServicesServiceEditTab } from "./clinic-services-service-edit-tab";
import { ClinicServicesServicePricingTab } from "./clinic-services-service-pricing-tab";

export function ClinicServicesServiceDetailView() {
	const { service, activeServiceTab, handleTabChange } =
		useClinicServicesServiceDetailView();

	if (!service) {
		return (
			<AppAlert
				alertType="warning"
				title="ไม่พบข้อมูลบริการ"
				description="ไม่พบข้อมูลรายการบริการที่เลือก"
			/>
		);
	}

	return (
		<Tabs value={activeServiceTab} onValueChange={handleTabChange}>
			<AppTabsList className="w-full">
				<AppTabsTrigger value="details" className="flex-1">
					<FolderTree className="size-4" aria-hidden="true" />
					<span>ข้อมูลบริการและหมวดหมู่</span>
				</AppTabsTrigger>
				<AppTabsTrigger value="pricing" className="flex-1">
					<HandCoins className="size-4" aria-hidden="true" />
					<span>ราคาและประวัติราคา</span>
				</AppTabsTrigger>
			</AppTabsList>

			<TabsContent value="details" className="pt-4">
				<ClinicServicesServiceEditFormProvider>
					<ClinicServicesServiceEditTab />
				</ClinicServicesServiceEditFormProvider>
			</TabsContent>

			<TabsContent value="pricing" className="pt-4">
				<ClinicServicesServicePricingTab />
			</TabsContent>
		</Tabs>
	);
}
