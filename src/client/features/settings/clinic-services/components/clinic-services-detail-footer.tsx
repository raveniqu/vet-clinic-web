import { Check, FileEdit, Loader2, Pencil, Plus, Save } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { useClinicServicesDetailFooter } from "../hooks/use-clinic-services-detail-footer";

export function ClinicServicesDetailFooter() {
	const {
		viewKind,
		activeServiceTab,
		isDetailFormDirty,
		isDetailFormPending,
		isDetailFormEditing,
		isPricingRevisionOpen,
		canActivateService,
		isActivatingService,
		pricingActionLabel,
		pricingSubmitLabel,
		categoryFormId,
		editFormId,
		servicePriceFormId,
		handleEditCategory,
		handleAddServiceInCategory,
		handleCancelCategoryForm,
		handleStartDetailEdit,
		handleCancelDetailEdit,
		handleOpenPricingRevision,
		handleCancelPricingRevision,
		handleActivateService,
		handleClose,
	} = useClinicServicesDetailFooter();

	if (!viewKind) return null;

	return (
		<>
			<Separator />
			<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-2 bg-background">
				{viewKind === "category-services" && (
					<>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={handleEditCategory}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<Pencil data-icon="inline-start" aria-hidden="true" />
							<span>แก้ไขหมวดหมู่</span>
						</Button>

						<div className="flex flex-wrap items-center gap-2">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleClose}
								className={BUTTON_TRANSLUCENT_HOVER}
							>
								ปิดหน้าต่าง
							</Button>
							<Button
								type="button"
								size="sm"
								onClick={handleAddServiceInCategory}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มบริการในหมวดนี้</span>
							</Button>
						</div>
					</>
				)}

				{viewKind === "category-create" && (
					<>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={isDetailFormPending}
							onClick={handleCancelCategoryForm}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							ยกเลิก
						</Button>

						<Button
							type="submit"
							form={categoryFormId}
							size="sm"
							disabled={isDetailFormPending}
						>
							{isDetailFormPending ? (
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
							) : (
								<Save data-icon="inline-start" aria-hidden="true" />
							)}
							<span>สร้างหมวดหมู่ใหม่</span>
						</Button>
					</>
				)}

				{editFormId &&
					(isDetailFormEditing ? (
						<>
							<span />
							<div className="flex flex-wrap items-center gap-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									disabled={isDetailFormPending}
									onClick={handleCancelDetailEdit}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									ยกเลิก
								</Button>
								<Button
									type="submit"
									form={editFormId}
									size="sm"
									disabled={!isDetailFormDirty || isDetailFormPending}
								>
									{isDetailFormPending ? (
										<Loader2
											className="animate-spin"
											data-icon="inline-start"
											aria-hidden="true"
										/>
									) : (
										<Save data-icon="inline-start" aria-hidden="true" />
									)}
									<span>บันทึกการเปลี่ยนแปลง</span>
								</Button>
							</div>
						</>
					) : (
						<>
							<span />
							<div className="flex flex-wrap items-center gap-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleClose}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									ปิดหน้าต่าง
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleStartDetailEdit}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									<Pencil data-icon="inline-start" aria-hidden="true" />
									<span>แก้ไขข้อมูล</span>
								</Button>
							</div>
						</>
					))}

				{viewKind === "service-detail" &&
					activeServiceTab === "pricing" &&
					(isPricingRevisionOpen ? (
						<>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={isDetailFormPending}
								onClick={handleCancelPricingRevision}
								className={BUTTON_TRANSLUCENT_HOVER}
							>
								ยกเลิก
							</Button>
							<div className="flex flex-wrap items-center gap-2">
								<Button
									type="submit"
									form={servicePriceFormId}
									value="DRAFT"
									variant="ghost"
									size="sm"
									disabled={isDetailFormPending}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									<FileEdit data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกร่าง</span>
								</Button>
								<Button
									type="submit"
									form={servicePriceFormId}
									value="ACTIVE"
									size="sm"
									disabled={isDetailFormPending}
								>
									{isDetailFormPending ? (
										<Loader2
											className="animate-spin"
											data-icon="inline-start"
											aria-hidden="true"
										/>
									) : (
										<Save data-icon="inline-start" aria-hidden="true" />
									)}
									<span>{pricingSubmitLabel}</span>
								</Button>
							</div>
						</>
					) : canActivateService ? (
						<>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={isActivatingService || isDetailFormPending}
								onClick={handleOpenPricingRevision}
								className={BUTTON_TRANSLUCENT_HOVER}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>{pricingActionLabel}</span>
							</Button>
							<div className="flex flex-wrap items-center gap-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									disabled={isActivatingService}
									onClick={handleClose}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									ปิดหน้าต่าง
								</Button>
								<Button
									type="button"
									size="sm"
									disabled={isActivatingService || isDetailFormPending}
									onClick={() => void handleActivateService()}
								>
									{isActivatingService ? (
										<Loader2
											className="animate-spin"
											data-icon="inline-start"
											aria-hidden="true"
										/>
									) : (
										<Check data-icon="inline-start" aria-hidden="true" />
									)}
									<span>เปิดใช้งานบริการ</span>
								</Button>
							</div>
						</>
					) : (
						<>
							<span />
							<div className="flex flex-wrap items-center gap-2">
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleClose}
									className={BUTTON_TRANSLUCENT_HOVER}
								>
									ปิดหน้าต่าง
								</Button>
								<Button
									type="button"
									size="sm"
									onClick={handleOpenPricingRevision}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>{pricingActionLabel}</span>
								</Button>
							</div>
						</>
					))}
			</AppSheetFooter>
		</>
	);
}
