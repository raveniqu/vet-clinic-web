import { FlaskConical, Plus } from "lucide-react";
import { EncounterDiagnosticOrderCard } from "#/client/features/encounters/components/details/tab-diagnostics/encounter-diagnostic-order-card";
import { EncounterDiagnosticOrderItemProvider } from "#/client/features/encounters/contexts/encounter-diagnostic-order-item.context";
import { useEncounterDiagnosticsOrdersList } from "#/client/features/encounters/hooks/use-encounter-diagnostics-orders-list";
import { AppCardContent } from "#/client/shared/components/app-card";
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

export function EncounterDiagnosticsOrdersList() {
	const {
		totalOrdersCount,
		filteredOrders,
		highlightId,
		canManageNewOrders,
		openOrderSheet,
		resetFilter,
	} = useEncounterDiagnosticsOrdersList();

	return (
		<AppCardContent className="flex flex-col gap-4">
			{totalOrdersCount === 0 ? (
				<Empty className="p-8">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<FlaskConical aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle>ยังไม่มีคำสั่งตรวจแล็บหรือภาพวินิจฉัยในเคสนี้</EmptyTitle>
						<EmptyDescription className="leading-relaxed">
							{canManageNewOrders
								? "สามารถสั่งตรวจได้หลายรายการในครั้งเดียว ทั้งรายการตรวจในคลินิกและส่งห้องปฏิบัติการภายนอก พร้อมคำนวณค่าบริการอัตโนมัติ"
								: "ยังไม่มีคำสั่งตรวจทางห้องปฏิบัติการหรือภาพวินิจฉัยสำหรับเคสนี้"}
						</EmptyDescription>
					</EmptyHeader>
					{canManageNewOrders ? (
						<EmptyContent>
							<Button type="button" size="sm" onClick={openOrderSheet}>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>สั่งตรวจรายการแรก</span>
							</Button>
						</EmptyContent>
					) : null}
				</Empty>
			) : filteredOrders.length === 0 ? (
				<Empty className="p-6">
					<EmptyHeader>
						<EmptyTitle>ไม่พบคำสั่งตรวจในตัวกรองสถานะที่เลือก</EmptyTitle>
						<EmptyDescription className="leading-relaxed">
							ลองสลับตัวกรองเป็นทั้งหมดเพื่อดูประวัติคำสั่งตรวจทั้งหมดของเคสนี้
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={resetFilter}
						>
							<span>แสดงคำสั่งตรวจทั้งหมด</span>
						</Button>
					</EmptyContent>
				</Empty>
			) : (
				<div className="flex flex-col gap-4">
					{filteredOrders.map((order) => (
						<EncounterDiagnosticOrderItemProvider
							key={order.diagnosticOrderId}
							order={order}
							isHighlighted={highlightId === order.diagnosticOrderId}
						>
							<EncounterDiagnosticOrderCard />
						</EncounterDiagnosticOrderItemProvider>
					))}
				</div>
			)}
		</AppCardContent>
	);
}
