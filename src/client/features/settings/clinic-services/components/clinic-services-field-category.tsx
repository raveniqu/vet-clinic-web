import {
	CheckCircle2,
	FolderOpenDot,
	FolderPlus,
	FolderTree,
} from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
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
		handleSelectCategory,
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
					<ItemGroup className="max-h-96 gap-2 overflow-y-auto p-1 pr-2">
						{groupedCategories.map((group) => {
							const rootSelected =
								selectedCategoryId === String(group.root.serviceCategoryId);
							const rootCount =
								serviceCountByCategoryId.get(group.root.serviceCategoryId) ?? 0;

							return (
								<div
									key={group.root.serviceCategoryId}
									className="flex flex-col gap-2"
								>
									<button
										type="button"
										disabled={isSubmitting}
										onClick={() =>
											handleSelectCategory(group.root.serviceCategoryId)
										}
										className="w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										<Item
											variant="muted"
											className={
												rootSelected
													? "gap-3 bg-primary/10 px-4 py-3"
													: "gap-3 px-4 py-3 transition-colors hover:bg-muted/80"
											}
										>
											<ItemMedia variant="icon">
												<FolderOpenDot className="size-4" aria-hidden="true" />
											</ItemMedia>
											<ItemContent className="min-w-0 gap-1">
												<ItemTitle className="text-sm font-medium text-foreground">
													{group.root.categoryName}
												</ItemTitle>
												<ItemDescription className="text-xs leading-relaxed">
													{rootCount} บริการโดยตรง
													{group.root.description
														? ` · ${group.root.description}`
														: ""}
												</ItemDescription>
											</ItemContent>
											<ItemActions className="shrink-0">
												{rootSelected && (
													<InfoBadge>
														<CheckCircle2
															className="size-3"
															aria-hidden="true"
														/>
														<span>ที่เลือก</span>
													</InfoBadge>
												)}
											</ItemActions>
										</Item>
									</button>

									{group.children.length > 0 && (
										<div className="flex flex-col gap-2 pl-6 md:pl-8">
											{group.children.map((child) => {
												const childSelected =
													selectedCategoryId ===
													String(child.serviceCategoryId);
												const childCount =
													serviceCountByCategoryId.get(
														child.serviceCategoryId,
													) ?? 0;

												return (
													<button
														key={child.serviceCategoryId}
														type="button"
														disabled={isSubmitting}
														onClick={() =>
															handleSelectCategory(child.serviceCategoryId)
														}
														className="w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
													>
														<Item
															variant="muted"
															className={
																childSelected
																	? "gap-3 bg-primary/10 px-4 py-3"
																	: "gap-3 px-4 py-3 transition-colors hover:bg-muted/80"
															}
														>
															<ItemMedia variant="icon">
																<FolderTree
																	className="size-4"
																	aria-hidden="true"
																/>
															</ItemMedia>
															<ItemContent className="min-w-0 gap-1">
																<ItemTitle className="text-sm font-medium text-foreground">
																	{child.categoryName}
																</ItemTitle>
																<ItemDescription className="text-xs leading-relaxed">
																	หมวดย่อย · {childCount} บริการ
																</ItemDescription>
															</ItemContent>
															<ItemActions className="shrink-0">
																{childSelected && (
																	<InfoBadge>
																		<CheckCircle2
																			className="size-3"
																			aria-hidden="true"
																		/>
																		<span>ที่เลือก</span>
																	</InfoBadge>
																)}
															</ItemActions>
														</Item>
													</button>
												);
											})}
										</div>
									)}
								</div>
							);
						})}
					</ItemGroup>
				)}
			</div>
		</AppFieldSet>
	);
}
