import { FolderOpenDot, X } from "lucide-react";
import { useClinicServicesDetailSheet } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-sheet";
import { SERVICE_CATALOG_STATUS_LABELS } from "#/client/features/settings/clinic-services/models/clinic-services.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { ClinicServicesDetailSheetHeaderCategoryEdit } from "./clinic-services-detail-sheet-header-category-edit";
import { ClinicServicesDetailSheetHeaderCategoryMenu } from "./clinic-services-detail-sheet-header-category-menu";

function renderHeaderServiceStatusBadge(status: ServiceCatalogStatusDto) {
	const label = SERVICE_CATALOG_STATUS_LABELS[status];
	switch (status) {
		case "ACTIVE":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "DRAFT":
			return <InfoBadge>{label}</InfoBadge>;
		case "SUSPENDED":
			return <WarningBadge>{label}</WarningBadge>;
		case "DISCONTINUED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

export function ClinicServicesDetailSheetHeader() {
	const {
		sheetHeader,
		isInlineCategoryEditing,
		canShowCategoryActions,
		onClose,
	} = useClinicServicesDetailSheet();

	const hasHeaderBadges =
		Boolean(sheetHeader.serviceStatus) || Boolean(sheetHeader.kindBadgeLabel);

	const closeButton = (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="ปิดหน้าต่าง"
						onClick={onClose}
						className={BUTTON_TRANSLUCENT_HOVER}
					/>
				}
			>
				<X aria-hidden="true" />
			</TooltipTrigger>
			<TooltipContent>ปิดหน้าต่าง</TooltipContent>
		</Tooltip>
	);

	return (
		<AppSheetHeader className="bg-background">
			{isInlineCategoryEditing ? (
				<ClinicServicesDetailSheetHeaderCategoryEdit />
			) : (
				<>
					<div className="flex items-start justify-between gap-4">
						<div className="flex min-w-0 flex-1 flex-col gap-2">
							<AppSheetTitle icon={FolderOpenDot}>
								<span>{sheetHeader.title}</span>
								{sheetHeader.isStandardRoot && (
									<InfoBadge>หมวดมาตรฐานระบบ</InfoBadge>
								)}
								{sheetHeader.kindBadgeLabel && (
									<GhostBadge>{sheetHeader.kindBadgeLabel}</GhostBadge>
								)}
								{hasHeaderBadges &&
									sheetHeader.serviceStatus &&
									renderHeaderServiceStatusBadge(sheetHeader.serviceStatus)}
							</AppSheetTitle>

							<AppSheetDescription className="text-sm leading-relaxed">
								{sheetHeader.description}
							</AppSheetDescription>
						</div>

						<div className="flex shrink-0 items-center gap-2">
							{canShowCategoryActions && (
								<ClinicServicesDetailSheetHeaderCategoryMenu />
							)}

							{closeButton}
						</div>
					</div>

					{(sheetHeader.activePriceText || sheetHeader.durationSummaryText) && (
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
				</>
			)}
		</AppSheetHeader>
	);
}
