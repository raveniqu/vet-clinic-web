import { FileText, Lock, Tag } from "lucide-react";
import { useAppointmentDetailInfo } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-info";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Item,
	ItemContent,
	ItemGroup,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function AppointmentDetailInfoCard() {
	const { hasAppointment, infoView } = useAppointmentDetailInfo();

	if (!hasAppointment || !infoView) return null;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<FileText className="size-4 text-primary" aria-hidden="true" />
					<span>ข้อมูลนัดหมายและรายการบริการ</span>
				</AppCardTitle>
			</AppCardHeader>

			<AppCardContent>
				<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
					<span className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
						<span
							className={`size-2 shrink-0 rounded-full ${infoView.typeMeta.badgeDotClass}`}
							aria-hidden="true"
						/>
						<span>{infoView.typeMeta.label}</span>
					</span>

					{!infoView.isWalkIn ? (
						<span className="inline-flex items-center gap-1">
							<Tag className="size-3 shrink-0" aria-hidden="true" />
							<span>ช่องทางจอง:</span>
							<span className="font-medium text-foreground">
								{infoView.bookingChannelLabel}
							</span>
						</span>
					) : null}
				</div>

				<Separator />

				<div className="flex flex-col gap-1">
					<span className="text-xs font-medium text-muted-foreground">
						{infoView.isWalkIn ? "อาการสำคัญ" : "เหตุผลการนัดหมาย / อาการเบื้องต้น"}
					</span>
					<p className="text-sm leading-relaxed text-foreground">
						{infoView.appointmentReason || "— ไม่ได้ระบุรายละเอียด —"}
					</p>
				</div>

				<div className="flex flex-col gap-2">
					<div className="flex items-center justify-between gap-2">
						<span className="text-xs font-medium text-muted-foreground">
							{infoView.isWalkIn
								? `รายการบริการ (${infoView.services.length} รายการ)`
								: `บริการที่นัดไว้ (${infoView.services.length} รายการ)`}
						</span>
						{infoView.totalServiceDuration > 0 ? (
							<Badge variant="ghost" className="tabular-nums">
								เวลารวม {infoView.totalServiceDuration} นาที
							</Badge>
						) : null}
					</div>

					<ItemGroup className="gap-2">
						{infoView.services.map((service) => (
							<Item
								key={service.serviceCatalogId}
								variant="muted"
								size="xs"
								className="gap-2 px-3 py-2"
							>
								<ItemContent className="gap-1">
									<div className="flex w-full items-center justify-between gap-2">
										<span className="text-sm font-medium text-foreground">
											{service.serviceNameSnapshot}
										</span>
										<span className="shrink-0 text-xs text-muted-foreground tabular-nums">
											{service.durationMinutes} นาที
										</span>
									</div>
									{service.notes ? (
										<p className="text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
											{service.notes}
										</p>
									) : null}
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				</div>

				{infoView.internalNotes ? (
					<>
						<Separator />
						<div className="flex flex-col gap-1 rounded-xl bg-muted/50 p-3">
							<span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
								<Lock className="size-3" aria-hidden="true" />
								<span>หมายเหตุภายในคลินิก (ไม่ส่งให้ลูกค้า)</span>
							</span>
							<p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
								{infoView.internalNotes}
							</p>
						</div>
					</>
				) : null}
			</AppCardContent>
		</AppCard>
	);
}
