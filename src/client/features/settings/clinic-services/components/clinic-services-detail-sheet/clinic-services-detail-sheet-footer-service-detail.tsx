import { Check, FileEdit, Loader2, Plus, Save } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesDetailSheetFooterServiceDetail() {
	const {
		activeServiceTab,
		isDetailFormPending,
		isPricingRevisionOpen,
		canActivateService,
		isActivatingService,
		pricingActionLabel,
		pricingSubmitLabel,
		servicePriceFormId,
		handleOpenPricingRevision,
		handleCancelPricingRevision,
		handleActivateService,
		handleClose,
	} = useClinicServicesDetailFooter();
	return (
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
					<Button type="button" size="sm" onClick={handleOpenPricingRevision}>
						<Plus data-icon="inline-start" aria-hidden="true" />
						<span>{pricingActionLabel}</span>
					</Button>
				</div>
			</>
		))
	);
}
