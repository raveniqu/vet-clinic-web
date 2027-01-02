import { ArrowLeft, Check, FileEdit, Loader2, Save } from "lucide-react";
import { useClinicServicesDetailFooter } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-footer";
import { useClinicServicesFooterActivateAction } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-footer-activate-action";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesDetailSheetFooterServiceDetail() {
	const {
		canGoBack,
		activeServiceTab,
		isDetailFormPending,
		isPricingRevisionOpen,
		canActivateService,
		pricingSubmitLabel,
		servicePriceFormId,
		handleBack,
		handleCancelPricingRevision,
	} = useClinicServicesDetailFooter();
	const { isActivatingService, handleActivateService } =
		useClinicServicesFooterActivateAction();

	if (activeServiceTab !== "pricing") return null;

	if (isPricingRevisionOpen) {
		return (
			<>
				<Button
					type="button"
					variant="outline"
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
						variant="outline"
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
		);
	}

	if (canActivateService) {
		return (
			<>
				{canGoBack ? (
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isActivatingService || isDetailFormPending}
						onClick={handleBack}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<ArrowLeft data-icon="inline-start" aria-hidden="true" />
						<span>ย้อนกลับ</span>
					</Button>
				) : (
					<span />
				)}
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
			</>
		);
	}

	if (!canGoBack) return null;

	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			onClick={handleBack}
			className={BUTTON_TRANSLUCENT_HOVER}
		>
			<ArrowLeft data-icon="inline-start" aria-hidden="true" />
			<span>ย้อนกลับ</span>
		</Button>
	);
}
