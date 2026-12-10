import { AlertTriangle, ArrowRightLeft, Clock, Info, X } from "lucide-react";
import { useBookingSelectedServices } from "#/client/features/appointments-old/hooks/use-booking-selected-services";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldDescription,
	AppFieldError,
} from "#/client/shared/components/app-field";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function BookingSelectedServicesList() {
	const {
		hasDraft,
		selectedServiceItems,
		selectedCount,
		durationSummary,
		effectiveDurationMinutes,
		consistency,
		selectedPetName,
		selectedPetSpeciesName,
		servicesError,
		handleRemoveService,
		handleApplySuggestedType,
		handleApplyAlternateType,
	} = useBookingSelectedServices();

	if (!hasDraft) return null;

	return (
		<div className="flex flex-col gap-4">
			{selectedCount === 0 ? (
				<Item variant="muted" className="gap-4 p-4">
					<ItemContent className="gap-2">
						<ItemTitle className="text-sm font-medium text-foreground">
							ยังไม่ได้เลือกรายการบริการ
						</ItemTitle>
						<ItemDescription className="text-sm leading-relaxed">
							เลือกจากบริการแนะนำด้านบน
							หรือกดค้นหาบริการจากทุกหมวดเพื่อคำนวณระยะเวลานัดหมายอัตโนมัติ
						</ItemDescription>
					</ItemContent>
				</Item>
			) : (
				<div className="flex flex-col gap-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span className="text-sm font-medium text-foreground">
							บริการที่เลือกไว้ ({selectedCount} รายการ)
						</span>
						<Badge variant="secondary" className="gap-2 tabular-nums">
							<Clock className="size-3" aria-hidden="true" />
							<span>รวม {effectiveDurationMinutes} นาที</span>
						</Badge>
					</div>

					<div className="flex flex-col gap-2">
						{selectedServiceItems.map((item) => (
							<Item
								key={item.serviceCatalogId}
								variant="outline"
								className="animate-in gap-4 p-4 duration-200 fade-in-0 slide-in-from-top-1 motion-reduce:animate-none"
							>
								<ItemContent className="gap-2">
									<ItemTitle className="flex flex-wrap items-center gap-2 text-sm font-medium">
										<span>{item.serviceName}</span>
										{item.isCustom ? (
											<Badge variant="outline">กำหนดเอง</Badge>
										) : null}
										{item.isSpeciesMismatch ? (
											<WarningBadge>คนละชนิดสัตว์</WarningBadge>
										) : null}
									</ItemTitle>
									<ItemDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
										<span>{item.categoryName}</span>
										<span>·</span>
										<span className="tabular-nums">
											{item.defaultDurationMinutes} นาที
											{item.bufferMinutes > 0
												? ` (+เตรียม/พักฟื้น ${item.bufferMinutes} น.)`
												: ""}
										</span>
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										onClick={() => handleRemoveService(item.serviceCatalogId)}
										aria-label={`เอาบริการ ${item.serviceName} ออก`}
									>
										<X className="size-4" aria-hidden="true" />
									</Button>
								</ItemActions>
							</Item>
						))}
					</div>

					<AppFieldDescription className="tabular-nums">
						{durationSummary.totalBufferMinutes > 0
							? `คำนวณเวลาตรวจแนะนำ ${durationSummary.baseDurationMinutes} นาที + เวลาเตรียม/พักฟื้น ${durationSummary.totalBufferMinutes} นาที (รวม ${durationSummary.totalDurationMinutes} นาที)`
							: `ระบบคำนวณระยะเวลาตรวจแนะนำจากบริการที่เลือกอัตโนมัติ (รวม ${durationSummary.totalDurationMinutes} นาที)`}
					</AppFieldDescription>
				</div>
			)}

			{consistency.typeMismatch ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<AlertTriangle className="size-4 text-warning" aria-hidden="true" />
					<AlertTitle className="text-sm font-semibold">
						ประเภทการนัดกับบริการที่เลือกอาจไม่ตรงกัน
					</AlertTitle>
					<AlertDescription className="flex flex-col gap-2 text-sm leading-relaxed">
						<span>{consistency.typeMismatch.reason}</span>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleApplySuggestedType}
							>
								<ArrowRightLeft data-icon="inline-start" aria-hidden="true" />
								<span>
									เปลี่ยนประเภทเป็น “{consistency.typeMismatch.suggestedTypeLabel}”
								</span>
							</Button>
						</div>
					</AlertDescription>
				</Alert>
			) : consistency.crossProcedureNotice ? (
				<Alert className="gap-2 has-[>svg]:gap-x-4">
					<Info className="size-4 text-primary" aria-hidden="true" />
					<AlertTitle className="text-sm font-semibold">
						มีการจองบริการหัตถการร่วมกันข้ามหมวด
					</AlertTitle>
					<AlertDescription className="flex flex-col gap-2 text-sm leading-relaxed">
						<span>{consistency.crossProcedureNotice.message}</span>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleApplyAlternateType}
							>
								<ArrowRightLeft data-icon="inline-start" aria-hidden="true" />
								<span>
									สลับประเภทหลักเป็น “
									{consistency.crossProcedureNotice.alternateTypeLabel}”
								</span>
							</Button>
						</div>
					</AlertDescription>
				</Alert>
			) : null}

			{consistency.speciesMismatches.length > 0 ? (
				<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
					<AlertTriangle className="size-4" aria-hidden="true" />
					<AlertTitle className="text-sm font-semibold">
						พบบริการที่ระบุสำหรับชนิดสัตว์อื่น
					</AlertTitle>
					<AlertDescription className="text-sm leading-relaxed">
						สัตว์ที่เลือกคือ {selectedPetName} ({selectedPetSpeciesName}) แต่มีบริการ:{" "}
						{consistency.speciesMismatches
							.map((srv) => srv.serviceName)
							.join(", ")}{" "}
						กรุณาตรวจสอบว่าต้องการใช้บริการนี้จริงหรือไม่
					</AlertDescription>
				</Alert>
			) : null}

			{servicesError ? (
				<AppFieldError id="booking-services-error">
					{servicesError}
				</AppFieldError>
			) : null}
		</div>
	);
}
