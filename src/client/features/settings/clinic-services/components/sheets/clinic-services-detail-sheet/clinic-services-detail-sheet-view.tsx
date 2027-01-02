import { useClinicServicesCategorySheetView } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-sheet-view";
import { AppAlert } from "#/client/shared/components/app-alert";
import { ClinicServicesDetailSheetViewCatalogs } from "./clinic-services-detail-sheet-view-catalogs";
import { ClinicServicesDetailSheetViewSubCategory } from "./clinic-services-detail-sheet-view-sub-category";

export function ClinicServicesCategorySheetView() {
	const { category } = useClinicServicesCategorySheetView();

	if (!category) {
		return (
			<AppAlert
				alertType="warning"
				title="ไม่พบข้อมูลหมวดหมู่"
				description="ไม่พบข้อมูลหมวดหมู่บริการที่เลือก"
			/>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<ClinicServicesDetailSheetViewCatalogs />
			<ClinicServicesDetailSheetViewSubCategory />
		</div>
	);
}
