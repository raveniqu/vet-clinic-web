import { ArrowLeft } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ClinicServicesDetailSheetFooterCategoryCreate } from "./clinic-services-detail-sheet-footer-category-create";
import { ClinicServicesDetailSheetFooterServiceDetail } from "./clinic-services-detail-sheet-footer-service-detail";
import { ClinicServicesDetailSheetFooterServiceEdit } from "./clinic-services-detail-sheet-footer-service-edit";

export function ClinicServicesDetailSheetFooter() {
	const {
		viewKind,
		canGoBack,
		activeServiceTab,
		isPricingRevisionOpen,
		canActivateService,
		editFormId,
		isDetailFormPending,
		handleBack,
	} = useClinicServicesDetailFooter();

	const hideFooter =
		!viewKind ||
		(viewKind === "category-services" && !canGoBack) ||
		(viewKind === "service-detail" &&
			activeServiceTab === "pricing" &&
			!isPricingRevisionOpen &&
			!canActivateService &&
			!canGoBack);

	if (hideFooter) return null;

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-2 bg-background">
			{viewKind === "category-services" && canGoBack && (
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isDetailFormPending}
					onClick={handleBack}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<ArrowLeft data-icon="inline-start" aria-hidden="true" />
					<span>ย้อนกลับ</span>
				</Button>
			)}

			{viewKind === "category-create" && (
				<ClinicServicesDetailSheetFooterCategoryCreate />
			)}

			{editFormId && <ClinicServicesDetailSheetFooterServiceEdit />}

			{viewKind === "service-detail" && (
				<ClinicServicesDetailSheetFooterServiceDetail />
			)}
		</AppSheetFooter>
	);
}
