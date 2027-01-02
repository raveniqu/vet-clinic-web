import { HandCoins, Plus } from "lucide-react";
import { formatThbCurrency } from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import { formatPriceEffectiveRange } from "#/client/features/settings/clinic-services/helpers/clinic-services-price.helper";
import { useClinicServicesServicePricingTab } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-pricing-tab";
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function ClinicServicesServicePricingTabCurrent() {
	const {
		activePrice,
		hasPriceHistory,
		isRevisionFormOpen,
		isPending,
		handleToggleRevisionForm,
	} = useClinicServicesServicePricingTab();

	return (
		<AppCard>
			<AppCardHeader className="flex justify-between">
				<AppCardTitle>
					<HandCoins
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>ราคาปัจจุบันที่ใช้งานอยู่</span>
					{!activePrice ? <GhostBadge>ยังไม่กำหนดราคา</GhostBadge> : null}
				</AppCardTitle>
				{!isRevisionFormOpen && (
					<AppCardAction>
						<Button
							type="button"
							variant="outline"
							size="xs"
							disabled={isPending}
							onClick={handleToggleRevisionForm}
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>{hasPriceHistory ? "ปรับราคาใหม่" : "กำหนดราคา"}</span>
						</Button>
					</AppCardAction>
				)}
			</AppCardHeader>

			<AppCardContent>
				<span className="text-2xl font-semibold text-foreground tabular-nums">
					{activePrice
						? formatThbCurrency(activePrice.unitPrice)
						: "ยังไม่กำหนดราคา"}
				</span>
				{activePrice && (
					<p className="text-xs leading-relaxed text-muted-foreground">
						ช่วงที่มีผล: {formatPriceEffectiveRange(activePrice)}
						{activePrice.priceReason
							? ` · เหตุผล: ${activePrice.priceReason}`
							: ""}
					</p>
				)}
			</AppCardContent>
		</AppCard>
	);
}
