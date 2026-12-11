import { Link } from "@tanstack/react-router";
import {
	ClipboardPlus,
	ExternalLink,
	FileText,
	MoreHorizontal,
} from "lucide-react";
import { useQueueCard } from "#/client/features/appointments/hooks/queue/use-queue-card";
import { useQueueList } from "#/client/features/appointments/hooks/queue/use-queue-list";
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
		secondaryActions,
		handleOpenDetail,
		handleOpenEncounter,
		handleSelectTransition,
	} = useQueueCard();
	const { petId, queueNumber, isInService } = useQueueList();

	return (
		<CardAction className="relative z-10">
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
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
						{isInService ? (
							<DropdownMenuItem onClick={handleOpenEncounter}>
								<ClipboardPlus aria-hidden="true" />
								<span>ส่งเปิดเวชระเบียน</span>
							</DropdownMenuItem>
						) : null}
						{petId !== null ? (
							<DropdownMenuItem
								render={
									<Link to="/pets/$petId" params={{ petId: String(petId) }} />
								}
							>
								<ExternalLink aria-hidden="true" />
								<span>เปิดโปรไฟล์สัตว์เลี้ยง</span>
							</DropdownMenuItem>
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
