import {
	closestCenter,
	DndContext,
	DragOverlay,
	MeasuringStrategy,
} from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
	ChevronRight,
	ChevronsDownUp,
	ChevronsUpDown,
	LayoutList,
	Stethoscope,
} from "lucide-react";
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
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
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
	ClinicServicesCategorySortRootItemProvider,
	ClinicServicesCategorySortRootOverlayProvider,
} from "../contexts/clinic-services-category-sort-item.context";
import {
	formatDurationSummary,
	formatThbCurrency,
} from "../helpers/clinic-services.helper";
import {
	CATEGORY_SORT_DROP_ANIMATION,
	CATEGORY_SORT_MODIFIERS,
} from "../hooks/use-clinic-services-category-reorder";
import { useClinicServicesListItems } from "../hooks/use-clinic-services-list-items";
import { SERVICE_CATALOG_STATUS_LABELS } from "../models/clinic-services.model";
import { ClinicServicesRootDragOverlay } from "./clinic-services-root-drag-overlay";
import { ClinicServicesSortableRootRow } from "./clinic-services-sortable-root-row";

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

export function ClinicServicesListItems() {
	const {
		rootNodes,
		serviceHits,
		isSearching,
		hasActiveFilters,
		hasExpandableCategories,
		areAllVisibleExpanded,
		isCategoryExpanded,
		orderedRootIds,
		canReorderRoots,
		canReorderSubcategories,
		activeDragRootId,
		activeDragRootNode,
		sensors,
		dndContextId,
		rootAccessibility,
		handleOpenCategory,
		handleCategoryOpenChange,
		handleToggleExpandAll,
		handleRootDragStart,
		handleRootDragCancel,
		handleRootDragEnd,
		handleReorderChildren,
		handleOpenService,
		handleOpenCreateService,
		handleResetFilters,
	} = useClinicServicesListItems();

	const hasNoResults = rootNodes.length === 0 && serviceHits.length === 0;

	const rootRows = rootNodes.map((node) => {
		const isTemporarilyCollapsedForDrag =
			activeDragRootId === node.category.serviceCategoryId;
		const isExpanded =
			!isTemporarilyCollapsedForDrag &&
			isCategoryExpanded(node.category.serviceCategoryId);

		return (
			<ClinicServicesCategorySortRootItemProvider
				key={node.category.serviceCategoryId}
				value={{
					node,
					canReorderRoot: canReorderRoots,
					canReorderChildren: canReorderSubcategories,
					isExpanded,
					isTemporarilyCollapsedForDrag,
					onOpenCategory: handleOpenCategory,
					onCategoryOpenChange: handleCategoryOpenChange,
					onReorderChildren: handleReorderChildren,
				}}
			>
				<ClinicServicesSortableRootRow />
			</ClinicServicesCategorySortRootItemProvider>
		);
	});

	if (hasNoResults) {
		return (
			<AppCard className="min-h-0 w-full flex-1">
				<AppCardHeader className="shrink-0">
					<AppCardTitle>
						<LayoutList
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>หมวดหมู่และรายการบริการ</span>
					</AppCardTitle>
				</AppCardHeader>

				<AppCardContent className="min-h-0 flex-1 justify-center">
					<Empty>
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<LayoutList className="size-6" aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ไม่พบบริการหรือหมวดหมู่ที่ค้นหา</EmptyTitle>
							<EmptyDescription className="text-sm leading-relaxed">
								{hasActiveFilters
									? "ลองปรับคำค้นหา ตัวกรองสถานะ หรือล้างตัวกรองเพื่อดูหมวดหมู่ทั้งหมด"
									: "เริ่มต้นด้วยการเพิ่มหมวดหมู่หรือรายการบริการแรกของคลินิก"}
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							{hasActiveFilters ? (
								<Button
									type="button"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_HOVER}
									onClick={handleResetFilters}
								>
									ล้างตัวกรองทั้งหมด
								</Button>
							) : (
								<Button type="button" onClick={handleOpenCreateService}>
									เพิ่มบริการแรก
								</Button>
							)}
						</EmptyContent>
					</Empty>
				</AppCardContent>
			</AppCard>
		);
	}

	return (
		<div className="flex min-h-0 w-full flex-1 flex-col gap-4">
			{serviceHits.length > 0 && (
				<AppCard
					className={
						rootNodes.length > 0 ? "w-full shrink-0" : "min-h-0 w-full flex-1"
					}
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
						className={
							rootNodes.length > 0
								? undefined
								: "min-h-0 flex-1 overflow-hidden"
						}
					>
						<ItemGroup
							className={
								rootNodes.length > 0
									? "max-h-56 gap-2 overflow-y-auto p-1 pr-2"
									: "max-h-120 min-h-0 flex-1 gap-2 overflow-y-auto p-1 pr-2 md:max-h-none"
							}
						>
							{serviceHits.map((hit) => {
								const categoryLabel = hit.parentCategory
									? `${hit.parentCategory.categoryName} → ${hit.category?.categoryName ?? ""}`
									: (hit.category?.categoryName ?? "ไม่ระบุหมวด");

								return (
									<button
										key={hit.service.serviceCatalogId}
										type="button"
										onClick={() =>
											handleOpenService(hit.service.serviceCatalogId)
										}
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
													{renderAbnormalServiceStatusBadge(hit.service.status)}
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
			)}

			{rootNodes.length > 0 && (
				<AppCard className="min-h-0 w-full flex-1">
					<AppCardHeader className="shrink-0">
						<AppCardTitle>
							<LayoutList
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							<span>
								{isSearching
									? `หมวดหมู่ที่เกี่ยวข้อง (${rootNodes.length})`
									: "หมวดหมู่บริการคลินิก"}
							</span>
						</AppCardTitle>
						<AppCardAction className="flex-wrap justify-end">
							{hasExpandableCategories && (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									aria-expanded={areAllVisibleExpanded}
									onClick={handleToggleExpandAll}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									{areAllVisibleExpanded ? (
										<ChevronsDownUp
											data-icon="inline-start"
											aria-hidden="true"
										/>
									) : (
										<ChevronsUpDown
											data-icon="inline-start"
											aria-hidden="true"
										/>
									)}
									<span>{areAllVisibleExpanded ? "ยุบทั้งหมด" : "ขยายทั้งหมด"}</span>
								</Button>
							)}
						</AppCardAction>
						<AppCardDescription>
							{canReorderRoots || canReorderSubcategories
								? "คลิกที่หมวดหมู่เพื่อดู แก้ไข หรือลากไอคอนด้านซ้ายเพื่อจัดลำดับ"
								: "คลิกที่หมวดหมู่เพื่อดู แก้ไข หรือจัดการรายการบริการและราคา"}
						</AppCardDescription>
					</AppCardHeader>

					<AppCardContent className="min-h-0 flex-1 overflow-hidden">
						{canReorderRoots ? (
							<DndContext
								id={dndContextId}
								sensors={sensors}
								collisionDetection={closestCenter}
								modifiers={CATEGORY_SORT_MODIFIERS}
								measuring={{
									droppable: { strategy: MeasuringStrategy.Always },
								}}
								accessibility={rootAccessibility}
								onDragStart={handleRootDragStart}
								onDragCancel={handleRootDragCancel}
								onDragEnd={handleRootDragEnd}
							>
								<SortableContext
									items={orderedRootIds}
									strategy={verticalListSortingStrategy}
								>
									<ItemGroup className="max-h-120 min-h-0 flex-1 scrollbar-thin scrollbar-thumb-secondary gap-2 overflow-y-auto p-1 pr-2 md:max-h-none">
										{rootRows}
									</ItemGroup>
								</SortableContext>
								<DragOverlay
									dropAnimation={CATEGORY_SORT_DROP_ANIMATION}
									modifiers={CATEGORY_SORT_MODIFIERS}
									style={{ height: "auto" }}
								>
									{activeDragRootNode ? (
										<ClinicServicesCategorySortRootOverlayProvider
											value={{ node: activeDragRootNode }}
										>
											<ClinicServicesRootDragOverlay />
										</ClinicServicesCategorySortRootOverlayProvider>
									) : null}
								</DragOverlay>
							</DndContext>
						) : (
							<ItemGroup className="max-h-120 min-h-0 flex-1 scrollbar-thin scrollbar-thumb-secondary gap-2 overflow-y-auto p-1 pr-2 md:max-h-none">
								{rootRows}
							</ItemGroup>
						)}
					</AppCardContent>
				</AppCard>
			)}
		</div>
	);
}
