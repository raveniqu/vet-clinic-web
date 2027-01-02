import { ArrowLeft, FolderOpenDot } from "lucide-react";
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
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";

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
	const { canGoBack, sheetHeader, onBack } = useClinicServicesDetailSheet();

	return (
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
				{sheetHeader.serviceStatus &&
					renderHeaderServiceStatusBadge(sheetHeader.serviceStatus)}

				{sheetHeader.isStandardRoot && <InfoBadge>หมวดมาตรฐานระบบ</InfoBadge>}

				{sheetHeader.kindBadgeLabel && (
					<GhostBadge>{sheetHeader.kindBadgeLabel}</GhostBadge>
				)}
			</div>

			<AppSheetTitle icon={FolderOpenDot}>{sheetHeader.title}</AppSheetTitle>

			<AppSheetDescription className="text-sm leading-relaxed">
				{sheetHeader.description}
			</AppSheetDescription>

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
		</AppSheetHeader>
	);
}
