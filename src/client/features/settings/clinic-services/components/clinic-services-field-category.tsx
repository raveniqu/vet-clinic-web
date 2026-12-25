import { FolderOpenDot, FolderPlus } from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppRadioCard,
	AppRadioGroup,
} from "#/client/shared/components/app-radio-group";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { resolveServiceCategoryIcon } from "../helpers/clinic-services.helper";
import { useClinicServicesFieldCategory } from "../hooks/use-clinic-services-field-category";
import { ClinicServicesCategoryCreatePanel } from "./clinic-services-category-create-panel";

export function ClinicServicesFieldCategory() {
	const {
		inputRef,
		isCreateCategoryMode,
		isSubmitting,
		searchQuery,
		selectedCategoryId,
		selectedCategory,
		categoryError,
		groupedCategories,
		serviceCountByCategoryId,
		handleSearchChange,
		handleClearSearch,
		handleSelectCategoryId,
		openInPlaceCategoryCreate,
	} = useClinicServicesFieldCategory();

	if (isCreateCategoryMode) {
		return <ClinicServicesCategoryCreatePanel />;
	}

	return (
		<AppFieldSet>
			<AppFieldLegend className="flex items-center gap-2">
				<FolderOpenDot className="size-4" aria-hidden="true" />
				<span>ขั้นตอนที่ 1: กำหนดหมวดหมู่บริการ</span>
			</AppFieldLegend>

			<div className="flex flex-col gap-4">
				<p className="text-sm leading-relaxed text-muted-foreground">
					เลือกหมวดหมู่ที่เปิดใช้งานสำหรับบริการนี้ หรือสร้างหมวดย่อยใหม่ทันทีโดยไม่ต้องปิดหน้าต่างนี้
				</p>

				{selectedCategory && (
					<AppAlert
						alertType="info"
						title={`หมวดหมู่ที่เลือก: ${selectedCategory.categoryName}`}
						description={
							selectedCategory.description ??
							"พร้อมใช้งานสำหรับรายการบริการใหม่ในขั้นตอนถัดไป"
						}
					/>
				)}

				<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
					<div className="flex-1">
						<AppSearchInput
							inputRef={inputRef}
							value={searchQuery}
							onChange={handleSearchChange}
							onClear={handleClearSearch}
							hasSearchTerm={searchQuery.trim().length > 0}
							placeholder="ค้นหาชื่อหมวดหมู่..."
							ariaLabel="ค้นหาหมวดหมู่บริการ"
							clearAriaLabel="ล้างคำค้นหาหมวดหมู่"
						/>
					</div>
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						disabled={isSubmitting}
						onClick={openInPlaceCategoryCreate}
					>
						<FolderPlus data-icon="inline-start" aria-hidden="true" />
						<span>สร้างหมวดหมู่ใหม่</span>
					</Button>
				</div>

				{categoryError && <AppFieldError>{categoryError}</AppFieldError>}

				{groupedCategories.length === 0 ? (
					<AppAlert
						alertType="warning"
						title="ไม่พบหมวดหมู่ที่ค้นหา"
						description="ไม่พบหมวดหมู่ที่ตรงกับคำค้นหา กรุณาลองคำอื่นหรือกด 'สร้างหมวดหมู่ใหม่'"
					/>
				) : (
					<AppRadioGroup
						columns={1}
						aria-label="หมวดหมู่บริการ"
						value={selectedCategoryId}
						onValueChange={handleSelectCategoryId}
						disabled={isSubmitting}
						className="max-h-96 gap-2 overflow-y-auto p-1 pr-2"
					>
						{groupedCategories.map((group) => {
							const rootCount =
								serviceCountByCategoryId.get(group.root.serviceCategoryId) ?? 0;

							return (
								<div
									key={group.root.serviceCategoryId}
									className="flex flex-col gap-2"
								>
									<AppRadioCard
										value={String(group.root.serviceCategoryId)}
										title={group.root.categoryName}
										icon={resolveServiceCategoryIcon(group.root.categoryCode)}
										badge={
											<GhostBadge className="tabular-nums">
												{rootCount} บริการ
											</GhostBadge>
										}
										description={group.root.description ?? undefined}
										disabled={isSubmitting}
									/>

									{group.children.length > 0 && (
										<div className="flex flex-col gap-2 pl-6 md:pl-8">
											{group.children.map((child) => {
												const childCount =
													serviceCountByCategoryId.get(
														child.serviceCategoryId,
													) ?? 0;

												return (
													<AppRadioCard
														key={child.serviceCategoryId}
														value={String(child.serviceCategoryId)}
														title={child.categoryName}
														badge={
															<>
																<GhostBadge>หมวดย่อย</GhostBadge>
																<GhostBadge className="tabular-nums">
																	{childCount} บริการ
																</GhostBadge>
															</>
														}
														description={child.description ?? undefined}
														disabled={isSubmitting}
													/>
												);
											})}
										</div>
									)}
								</div>
							);
						})}
					</AppRadioGroup>
				)}
			</div>
		</AppFieldSet>
	);
}
