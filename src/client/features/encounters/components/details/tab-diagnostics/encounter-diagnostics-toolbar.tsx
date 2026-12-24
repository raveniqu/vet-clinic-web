import {
	ExternalLink,
	FlaskConical,
	Loader2,
	Pause,
	Play,
	Plus,
} from "lucide-react";
import { useEncounterDiagnosticsToolbar } from "#/client/features/encounters/hooks/use-encounter-diagnostics-toolbar";
import {
	AppCardAction,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AppToggleGroup,
	AppToggleGroupItem,
} from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function EncounterDiagnosticsToolbar() {
	const {
		totalOrdersCount,
		orderFilter,
		filterOptions,
		handleFilterChange,
		canManageNewOrders,
		canViewCentralQueue,
		showQueueHoldButton,
		isWaitingResults,
		isTransitioningStatus,
		openOrderSheet,
		toggleQueueHold,
	} = useEncounterDiagnosticsToolbar();

	return (
		<>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<FlaskConical className="size-4 text-primary" aria-hidden="true" />
					<span>รายการตรวจทางห้องปฏิบัติการและภาพวินิจฉัย</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					จัดการคำสั่งตรวจในคลินิก การส่งตรวจภายนอก การบันทึกค่าตรวจ
					แนบไฟล์รายงานผลและภาพถ่าย รวมถึงการรับรองผลโดยสัตวแพทย์
				</AppCardDescription>
				<AppCardAction className="flex flex-wrap items-center gap-2">
					{canViewCentralQueue ? (
						<AppButtonLink
							to="/diagnostics"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>ดูคิวแล็บกลาง</span>
							<ExternalLink data-icon="inline-end" aria-hidden="true" />
						</AppButtonLink>
					) : null}

					{showQueueHoldButton ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							disabled={isTransitioningStatus}
							onClick={() => void toggleQueueHold()}
						>
							{isTransitioningStatus ? (
								<Loader2
									className="animate-spin"
									data-icon="inline-start"
									aria-hidden="true"
								/>
							) : isWaitingResults ? (
								<Play data-icon="inline-start" aria-hidden="true" />
							) : (
								<Pause data-icon="inline-start" aria-hidden="true" />
							)}
							<span>
								{isWaitingResults ? "เรียกคิวกลับเข้าตรวจต่อ" : "พักคิวรอผลตรวจ"}
							</span>
						</Button>
					) : null}

					{canManageNewOrders ? (
						<Button type="button" size="sm" onClick={openOrderSheet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>สั่งตรวจเพิ่ม</span>
						</Button>
					) : null}
				</AppCardAction>
			</AppCardHeader>

			{totalOrdersCount > 0 ? (
				<div className="flex justify-center p-6 pt-0">
					<AppToggleGroup
						size="sm"
						value={orderFilter}
						onValueChange={handleFilterChange}
						className="w-fit flex-wrap"
					>
						{filterOptions.map((option) => (
							<AppToggleGroupItem key={option.value} value={option.value}>
								{option.label}
							</AppToggleGroupItem>
						))}
					</AppToggleGroup>
				</div>
			) : null}
		</>
	);
}
