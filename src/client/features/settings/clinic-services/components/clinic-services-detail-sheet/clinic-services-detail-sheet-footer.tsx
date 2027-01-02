import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { ClinicServicesDetailSheetFooterCategoryCreate } from "./clinic-services-detail-sheet-footer-category-create";
import { ClinicServicesDetailSheetFooterCategoryEdit } from "./clinic-services-detail-sheet-footer-category-edit";
import { ClinicServicesDetailSheetFooterCategoryServices } from "./clinic-services-detail-sheet-footer-category-services";
import { ClinicServicesDetailSheetFooterServiceDetail } from "./clinic-services-detail-sheet-footer-service-detail";

export function ClinicServicesDetailSheetFooter() {
	const { viewKind, editFormId } = useClinicServicesDetailFooter();

	if (!viewKind) return null;

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-2 bg-background">
			{viewKind === "category-services" && (
				<ClinicServicesDetailSheetFooterCategoryServices />
			)}

			{viewKind === "category-create" && (
				<ClinicServicesDetailSheetFooterCategoryCreate />
			)}

			{editFormId && <ClinicServicesDetailSheetFooterCategoryEdit />}

			{viewKind === "service-detail" && (
				<ClinicServicesDetailSheetFooterServiceDetail />
			)}
		</AppSheetFooter>
	);
}
