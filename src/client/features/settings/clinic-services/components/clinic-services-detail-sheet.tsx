import { ArrowLeft, FolderOpenDot } from "lucide-react";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { useClinicServicesDetailSheet } from "../hooks/use-clinic-services-detail-sheet";
import { SERVICE_CATALOG_STATUS_LABELS } from "../models/clinic-services.model";
import { ClinicServicesCategoryFormView } from "./clinic-services-category-form-view";
import { ClinicServicesCategorySheetView } from "./clinic-services-category-sheet-view";
import { ClinicServicesDetailDiscardDialog } from "./clinic-services-detail-discard-dialog";
import { ClinicServicesDetailFooter } from "./clinic-services-detail-footer";
import { ClinicServicesPriceEditDialog } from "./clinic-services-price-edit-dialog";
import { ClinicServicesServiceActivateDialog } from "./clinic-services-service-activate-dialog";
import { ClinicServicesServiceDetailView } from "./clinic-services-service-detail-view";

function renderHeaderServiceStatusBadge(status: ServiceCatalogStatusDto) {
	const label = SERVICE_CATALOG_STATUS_LABELS[status];
	switch (status) {
		case "ACTIVE":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "DRAFT":
			return <InfoBadge>{label}</InfoBadge>;
		case "INACTIVE":
			return <WarningBadge>{label}</WarningBadge>;
		case "DISCONTINUED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

export function ClinicServicesDetailSheet() {
	const {
		sheetOpen,
		currentView,
		canGoBack,
		sheetHeader,
		onBack,
		onOpenChange,
	} = useClinicServicesDetailSheet();

	return (
		<>
			<Sheet open={sheetOpen} onOpenChange={onOpenChange}>
				<AppSheetContent className="flex h-full flex-col gap-0 overflow-hidden p-0">
					<AppSheetHeader className="bg-background pr-12">
						{canGoBack && (
							<div className="flex items-center pb-1">
								<Button
									type="button"
									variant="ghost"
									size="xs"
									onClick={onBack}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									<ArrowLeft data-icon="inline-start" aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
							</div>
						)}

						<div className="flex flex-wrap items-center gap-2">
							{sheetHeader.categoryStatus === "ACTIVE" ? (
								<SuccessBadge>เปิดใช้งาน</SuccessBadge>
							) : sheetHeader.categoryStatus === "INACTIVE" ? (
								<WarningBadge>ปิดใช้งานชั่วคราว</WarningBadge>
							) : null}

							{sheetHeader.serviceStatus &&
								renderHeaderServiceStatusBadge(sheetHeader.serviceStatus)}

							{sheetHeader.isStandardRoot && (
								<InfoBadge>หมวดมาตรฐานระบบ</InfoBadge>
							)}

							{sheetHeader.kindBadgeLabel && (
								<GhostBadge>{sheetHeader.kindBadgeLabel}</GhostBadge>
							)}

							{sheetHeader.displayOrder !== null && (
								<GhostBadge className="tabular-nums">
									ลำดับ {sheetHeader.displayOrder}
								</GhostBadge>
							)}
						</div>

						<AppSheetTitle icon={FolderOpenDot}>
							{sheetHeader.title}
						</AppSheetTitle>

						<AppSheetDescription className="text-sm leading-relaxed">
							{sheetHeader.description}
						</AppSheetDescription>

						{(sheetHeader.activePriceText ||
							sheetHeader.durationSummaryText) && (
							<div className="flex flex-wrap items-center justify-between gap-2 pt-1">
								{sheetHeader.durationSummaryText ? (
									<span className="text-xs text-muted-foreground tabular-nums">
										ระยะเวลา: {sheetHeader.durationSummaryText}
									</span>
								) : (
									<span />
								)}
								{sheetHeader.activePriceText && (
									<span className="text-base font-semibold text-foreground tabular-nums">
										{sheetHeader.activePriceText}
									</span>
								)}
							</div>
						)}
					</AppSheetHeader>

					<Separator />

					<div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
						{currentView?.kind === "category-services" && (
							<ClinicServicesCategorySheetView />
						)}
						{currentView?.kind === "service-detail" && (
							<ClinicServicesServiceDetailView />
						)}
						{(currentView?.kind === "category-create" ||
							currentView?.kind === "category-edit") && (
							<ClinicServicesCategoryFormView />
						)}
					</div>

					<ClinicServicesDetailFooter />
				</AppSheetContent>
			</Sheet>
			<ClinicServicesDetailDiscardDialog />
			<ClinicServicesPriceEditDialog />
			<ClinicServicesServiceActivateDialog />
		</>
	);
}
