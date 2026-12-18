import {
	ChevronRight,
	FolderOpenDot,
	FolderPlus,
	FolderTree,
	Stethoscope,
} from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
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
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import type { ServiceCatalogStatusDto } from "#/shared/schemas/core/core-enums.schema";
import {
	formatDurationSummary,
	formatThbCurrency,
} from "../helpers/clinic-services.helper";
import { useClinicServicesCategorySheetView } from "../hooks/use-clinic-services-category-sheet-view";
import { SERVICE_CATALOG_STATUS_LABELS } from "../models/clinic-services.model";

function renderAbnormalServiceStatusBadge(status: ServiceCatalogStatusDto) {
	if (status === "ACTIVE") return null;
	const label = SERVICE_CATALOG_STATUS_LABELS[status];
	switch (status) {
		case "DRAFT":
			return <InfoBadge>{label}</InfoBadge>;
		case "INACTIVE":
			return <WarningBadge>{label}</WarningBadge>;
		case "DISCONTINUED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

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

export function ClinicServicesCategorySheetView() {
	const {
		category,
		subcategories,
		services,
		handleSelectService,
		handleOpenSubcategory,
		handleAddSubcategory,
	} = useClinicServicesCategorySheetView();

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
			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<FolderTree
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>หมวดย่อยภายใต้หมวดนี้ ({subcategories.length})</span>
					</AppCardTitle>
					<AppCardAction>
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={handleAddSubcategory}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<FolderPlus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มหมวดย่อย</span>
						</Button>
					</AppCardAction>
					{subcategories.length === 0 && (
						<AppCardDescription>
							ยังไม่มีหมวดย่อย สามารถกด "เพิ่มหมวดย่อย" เพื่อแบ่งกลุ่มบริการให้ละเอียดขึ้น
						</AppCardDescription>
					)}
				</AppCardHeader>

				{subcategories.length > 0 && (
					<AppCardContent>
						<ItemGroup className="gap-2">
							{subcategories.map((sub) => (
								<button
									key={sub.category.serviceCategoryId}
									type="button"
									onClick={() =>
										handleOpenSubcategory(sub.category.serviceCategoryId)
									}
									className="w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
								>
									<Item
										variant="muted"
										className="gap-3 px-4 py-3 transition-colors hover:bg-muted/80"
									>
										<ItemMedia variant="icon">
											<FolderOpenDot className="size-4" aria-hidden="true" />
										</ItemMedia>
										<ItemContent className="min-w-0 gap-1">
											<ItemTitle className="text-sm font-medium text-foreground">
												{sub.category.categoryName}
											</ItemTitle>
											<ItemDescription className="text-xs leading-relaxed">
												{sub.category.description ?? "หมวดย่อยภายใต้หมวดนี้"}
											</ItemDescription>
										</ItemContent>
										<ItemActions className="shrink-0 gap-2">
											<GhostBadge className="tabular-nums">
												{sub.serviceCount} บริการ
											</GhostBadge>
											<ChevronRight
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
										</ItemActions>
									</Item>
								</button>
							))}
						</ItemGroup>
					</AppCardContent>
				)}
			</AppCard>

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
						<GhostBadge className="tabular-nums">
							{services.length} รายการ
						</GhostBadge>
					</AppCardAction>
				</AppCardHeader>

				<AppCardContent>
					{services.length === 0 ? (
						<AppAlert
							alertType="info"
							title="ยังไม่มีรายการบริการในหมวดนี้"
							description='กดปุ่ม "เพิ่มบริการในหมวดนี้" ที่แถบด้านล่างเพื่อเพิ่มรายการบริการและราคามาตรฐาน'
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
		</div>
	);
}
