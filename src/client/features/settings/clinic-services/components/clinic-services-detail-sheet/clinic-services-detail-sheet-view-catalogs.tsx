import { ChevronRight, Plus, Stethoscope } from "lucide-react";
import {
	formatDurationSummary,
	formatThbCurrency,
} from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import { useClinicServicesCategorySheetView } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-category-sheet-view";
import { SERVICE_CATALOG_STATUS_LABELS } from "#/client/features/settings/clinic-services/models/clinic-services.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";

function buildServiceMetadataSummary(service: {
	readonly defaultDurationMinutes: number;
	readonly preBufferMinutes: number;
	readonly postBufferMinutes: number;
	readonly requiresAppointment: boolean;
	readonly requiresVeterinarian: boolean;
	readonly isTaxable: boolean;
}): string {
	const parts = [formatDurationSummary(service)];
	if (service.requiresAppointment) {
		parts.push("ต้องนัดหมาย");
	}
	if (service.requiresVeterinarian) {
		parts.push("ระบุสัตวแพทย์");
	}
	if (service.isTaxable) {
		parts.push("คิด VAT");
	}
	return parts.join(" · ");
}

function renderAbnormalServiceStatusBadge(status: ServiceCatalogStatusDto) {
	if (status === "ACTIVE") return null;
	const label = SERVICE_CATALOG_STATUS_LABELS[status];
	switch (status) {
		case "DRAFT":
			return <InfoBadge>{label}</InfoBadge>;
		case "SUSPENDED":
			return <WarningBadge>{label}</WarningBadge>;
		case "DISCONTINUED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

export function ClinicServicesDetailSheetViewCatalogs() {
	const { services, handleSelectService, handleAddServiceInCategory } =
		useClinicServicesCategorySheetView();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<Stethoscope
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>รายการบริการในหมวดนี้</span>
				</AppCardTitle>
				<AppCardAction>
					<Button
						type="button"
						variant="outline"
						className={BUTTON_TRANSLUCENT_HOVER}
						size="sm"
						onClick={handleAddServiceInCategory}
					>
						<Plus data-icon="inline-start" aria-hidden="true" />
						<span>เพิ่มบริการ</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent>
				{services.length === 0 ? (
					<AppAlert
						alertType="info"
						title="ยังไม่มีรายการบริการในหมวดนี้"
						description='กดปุ่ม "เพิ่มบริการ" ที่มุมขวาบนของการ์ดนี้เพื่อเพิ่มรายการบริการและราคามาตรฐาน'
					/>
				) : (
					<ItemGroup className="gap-2">
						{services.map((row) => (
							<button
								key={row.service.serviceCatalogId}
								type="button"
								onClick={() =>
									handleSelectService(row.service.serviceCatalogId)
								}
								className="w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
							>
								<Item
									variant="muted"
									className="gap-3 px-4 py-3 transition-colors hover:bg-muted/80"
								>
									<ItemContent className="min-w-0 gap-1">
										<div className="flex flex-wrap items-center gap-2">
											<ItemTitle className="text-sm font-medium text-foreground">
												{row.service.serviceName}
											</ItemTitle>
											{renderAbnormalServiceStatusBadge(row.service.status)}
										</div>
										<ItemDescription className="text-xs leading-relaxed">
											{buildServiceMetadataSummary(row.service)}
										</ItemDescription>
									</ItemContent>
									<ItemActions className="shrink-0 gap-2">
										<span
											className={
												row.activePrice
													? "text-sm font-semibold text-foreground tabular-nums"
													: "text-xs text-muted-foreground"
											}
										>
											{row.activePrice
												? formatThbCurrency(row.activePrice.unitPrice)
												: "ยังไม่ตั้งราคา"}
										</span>
										<ChevronRight
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									</ItemActions>
								</Item>
							</button>
						))}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
