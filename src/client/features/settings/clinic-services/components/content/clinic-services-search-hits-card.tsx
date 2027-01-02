import { ChevronRight, Stethoscope } from "lucide-react";
import {
	formatDurationSummary,
	formatThbCurrency,
} from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import { useClinicServicesSearchHitsCard } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-search-hits-card";
import type { ServiceCatalogBadgeTone } from "#/client/features/settings/clinic-services/models/clinic-services.model";
import {
	SERVICE_CATALOG_STATUS_BADGE_TONE,
	SERVICE_CATALOG_STATUS_LABELS,
} from "#/client/features/settings/clinic-services/models/clinic-services.model";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

const CATALOG_BADGE_BY_TONE: Readonly<
	Record<ServiceCatalogBadgeTone, typeof InfoBadge>
> = {
	success: SuccessBadge,
	info: InfoBadge,
	warning: WarningBadge,
	negative: NegativeBadge,
};

export function ClinicServicesSearchHitsCard() {
	const { serviceHits, hasRootNodes, isSearching, handleOpenService } =
		useClinicServicesSearchHitsCard();

	return (
		<AppCard
			className={hasRootNodes ? "w-full shrink-0" : "min-h-0 w-full flex-1"}
		>
			<AppCardHeader className="shrink-0">
				<AppCardTitle>
					<Stethoscope
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>
						{isSearching ? "บริการที่ตรงกับการค้นหา" : "บริการฉบับร่าง / ปิดใช้งาน"}
					</span>
				</AppCardTitle>
				<AppCardAction>
					<GhostBadge className="tabular-nums">
						{serviceHits.length} รายการ
					</GhostBadge>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent
				className={hasRootNodes ? undefined : "min-h-0 flex-1 overflow-hidden"}
			>
				<ItemGroup
					className={
						hasRootNodes
							? "max-h-56 gap-2 overflow-y-auto p-1 pr-2"
							: "max-h-120 min-h-0 flex-1 gap-2 overflow-y-auto p-1 pr-2 md:max-h-none"
					}
				>
					{serviceHits.map((hit) => {
						const categoryLabel = hit.parentCategory
							? `${hit.parentCategory.categoryName} → ${hit.category?.categoryName ?? ""}`
							: (hit.category?.categoryName ?? "ไม่ระบุหมวด");
						const StatusBadge =
							hit.service.status === "ACTIVE"
								? null
								: CATALOG_BADGE_BY_TONE[
										SERVICE_CATALOG_STATUS_BADGE_TONE[hit.service.status]
									];

						return (
							<button
								key={hit.service.serviceCatalogId}
								type="button"
								onClick={() => handleOpenService(hit.service.serviceCatalogId)}
								className="w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
							>
								<Item
									variant="muted"
									className="gap-3 px-4 py-3 transition-colors hover:bg-muted/80"
								>
									<ItemMedia variant="icon">
										<Stethoscope className="size-4" aria-hidden="true" />
									</ItemMedia>
									<ItemContent className="min-w-0 gap-1">
										<div className="flex flex-wrap items-center gap-2">
											<ItemTitle className="text-sm font-medium text-foreground">
												{hit.service.serviceName}
											</ItemTitle>
											{StatusBadge && (
												<StatusBadge>
													{SERVICE_CATALOG_STATUS_LABELS[hit.service.status]}
												</StatusBadge>
											)}
										</div>
										<ItemDescription className="text-xs leading-relaxed">
											{categoryLabel} · {formatDurationSummary(hit.service)}
										</ItemDescription>
									</ItemContent>
									<ItemActions className="shrink-0 gap-2">
										<span
											className={
												hit.activePrice
													? "text-sm font-semibold text-foreground tabular-nums"
													: "text-xs text-muted-foreground"
											}
										>
											{hit.activePrice
												? formatThbCurrency(hit.activePrice.unitPrice)
												: "ยังไม่ตั้งราคา"}
										</span>
										<ChevronRight
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</ItemActions>
								</Item>
							</button>
						);
					})}
				</ItemGroup>
			</AppCardContent>
		</AppCard>
	);
}
