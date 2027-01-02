import { Check, History, Loader2, Pencil } from "lucide-react";
import { formatThbCurrency } from "#/client/features/settings/clinic-services/helpers/clinic-services.helper";
import { formatPriceEffectiveRange } from "#/client/features/settings/clinic-services/helpers/clinic-services-price.helper";
import { useClinicServicesServicePricingHistory } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-service-pricing-history";
import { SERVICE_PRICE_STATUS_LABELS } from "#/client/features/settings/clinic-services/models/clinic-services.model";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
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
import type { ServicePriceStatusDto } from "#/shared/schemas/core/core-enums.schema";

function renderPriceStatusBadge(status: ServicePriceStatusDto) {
	const label = SERVICE_PRICE_STATUS_LABELS[status];
	switch (status) {
		case "ACTIVE":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "DRAFT":
			return <InfoBadge>{label}</InfoBadge>;
		case "ENDED":
			return <GhostBadge>{label}</GhostBadge>;
		case "CANCELLED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

export function ClinicServicesServicePricingTabHistory() {
	const {
		priceHistory,
		updatingPriceId,
		isStatusPending,
		errorMessage,
		handleOpenEditPrice,
		handleUpdatePriceStatus,
	} = useClinicServicesServicePricingHistory();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<History
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>ประวัติราคาทั้งหมด</span>
				</AppCardTitle>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{errorMessage && (
					<AppAlert
						alertType="negative"
						title="ไม่สามารถอัปเดตสถานะราคาได้"
						description={errorMessage}
					/>
				)}

				{priceHistory.length === 0 ? (
					<AppAlert
						alertType="info"
						title="ยังไม่มีประวัติราคา"
						description='ยังไม่มีประวัติการตั้งราคาสำหรับบริการนี้ กดปุ่ม "กำหนดราคา" ที่มุมขวาบนของการ์ดราคาปัจจุบันเพื่อเริ่มต้น'
					/>
				) : (
					<ItemGroup className="gap-2">
						{priceHistory.map((row) => {
							const isRowUpdating =
								isStatusPending && updatingPriceId === row.servicePriceId;
							const isFutureScheduledActive =
								row.status === "ACTIVE" &&
								Date.parse(row.effectiveFrom) > Date.now();

							return (
								<Item
									key={row.servicePriceId}
									variant="muted"
									className="gap-3 px-4 py-3"
								>
									<ItemContent className="gap-1">
										<div className="flex flex-wrap items-center gap-2">
											<ItemTitle className="text-sm font-semibold tabular-nums">
												{formatThbCurrency(row.unitPrice)}
											</ItemTitle>
											{renderPriceStatusBadge(row.status)}
										</div>
										<ItemDescription className="text-xs leading-relaxed">
											{formatPriceEffectiveRange(row)}
										</ItemDescription>
										{row.priceReason && (
											<p className="text-xs leading-relaxed text-muted-foreground">
												เหตุผล: {row.priceReason}
											</p>
										)}
									</ItemContent>

									{(row.status === "DRAFT" || row.status === "ACTIVE") && (
										<ItemActions className="flex flex-wrap gap-2">
											{row.status === "DRAFT" && (
												<>
													<Button
														type="button"
														size="xs"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														disabled={isStatusPending}
														onClick={() =>
															handleOpenEditPrice(row.servicePriceId)
														}
													>
														<Pencil
															data-icon="inline-start"
															aria-hidden="true"
														/>
														<span>แก้ไข</span>
													</Button>
													<Button
														type="button"
														size="xs"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														disabled={isStatusPending}
														onClick={() =>
															void handleUpdatePriceStatus(
																row.servicePriceId,
																"ACTIVE",
															)
														}
													>
														{isRowUpdating ? (
															<Loader2
																className="animate-spin"
																data-icon="inline-start"
																aria-hidden="true"
															/>
														) : (
															<Check
																data-icon="inline-start"
																aria-hidden="true"
															/>
														)}
														<span>เปิดใช้งาน</span>
													</Button>
												</>
											)}

											{row.status === "ACTIVE" && !isFutureScheduledActive && (
												<Button
													type="button"
													size="xs"
													variant="ghost"
													className={BUTTON_TRANSLUCENT_HOVER}
													disabled={isStatusPending}
													onClick={() =>
														void handleUpdatePriceStatus(
															row.servicePriceId,
															"ENDED",
														)
													}
												>
													ปิดช่วงราคา
												</Button>
											)}

											<Button
												type="button"
												size="xs"
												variant="ghost"
												className={BUTTON_TRANSLUCENT_HOVER}
												disabled={isStatusPending}
												onClick={() =>
													void handleUpdatePriceStatus(
														row.servicePriceId,
														"CANCELLED",
													)
												}
											>
												ยกเลิก
											</Button>
										</ItemActions>
									)}
								</Item>
							);
						})}
					</ItemGroup>
				)}
			</AppCardContent>
		</AppCard>
	);
}
