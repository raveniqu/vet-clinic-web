import { Link } from "@tanstack/react-router";
import {
	ExternalLink,
	FileText,
	MoreHorizontal,
	Stethoscope,
} from "lucide-react";
import { useQueueKanbanCard } from "#/client/features/queues/hooks/use-queue-kanban-card";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { CardAction } from "#/client/shared/shadcn/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function QueueKanbanCardHeaderAction() {
	const {
		petId,
		hasKnownPetProfile,
		queueNumber,
		isInService,
		hasLinkedEncounter,
		secondaryActions,
		handleOpenDetail,
		handleOpenOpd,
		handleSelectTransition,
	} = useQueueKanbanCard();

	if (isInService) {
		return null;
	}

	return (
		<CardAction className="relative z-10">
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label={`จัดการคิว ${queueNumber}`}
							className="hover:bg-transparent aria-expanded:bg-transparent"
						/>
					}
				>
					<MoreHorizontal aria-hidden="true" />
				</DropdownMenuTrigger>
				<AppDropdownMenuContent align="end" className="w-fit">
					<DropdownMenuGroup>
						<DropdownMenuLabel>จัดการคิว {queueNumber}</DropdownMenuLabel>
						<DropdownMenuItem onClick={handleOpenDetail}>
							<FileText aria-hidden="true" />
							<span>ดู / แก้ไขรายละเอียดคิว</span>
						</DropdownMenuItem>
						<DropdownMenuItem onClick={handleOpenOpd}>
							<Stethoscope aria-hidden="true" />
							<span>
								{hasLinkedEncounter
									? "เปิดเวชระเบียน"
									: "ส่งเข้าตรวจและเปิดเวชระเบียน"}
							</span>
						</DropdownMenuItem>
						{petId > 0 ? (
							hasKnownPetProfile ? (
								<DropdownMenuItem
									render={
										<Link to="/pets/$petId" params={{ petId: String(petId) }} />
									}
								>
									<ExternalLink aria-hidden="true" />
									<span>เปิดโปรไฟล์สัตว์เลี้ยง</span>
								</DropdownMenuItem>
							) : (
								<DropdownMenuItem disabled>
									<ExternalLink aria-hidden="true" />
									<span>เปิดโปรไฟล์สัตว์เลี้ยง (ข้อมูลจำลอง)</span>
								</DropdownMenuItem>
							)
						) : null}
					</DropdownMenuGroup>

					{secondaryActions.length > 0 ? (
						<>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<DropdownMenuLabel>เปลี่ยนสถานะ</DropdownMenuLabel>
								{secondaryActions.map((action) => (
									<DropdownMenuItem
										key={action.status}
										variant={action.isDestructive ? "destructive" : "default"}
										onClick={() => handleSelectTransition(action.status)}
									>
										{action.label}
									</DropdownMenuItem>
								))}
							</DropdownMenuGroup>
						</>
					) : null}
				</AppDropdownMenuContent>
			</DropdownMenu>
		</CardAction>
	);
}
