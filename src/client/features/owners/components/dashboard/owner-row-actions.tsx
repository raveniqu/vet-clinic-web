import { Link } from "@tanstack/react-router";
import { Eye, MoreHorizontal, PencilLine, Trash2 } from "lucide-react";
import { useOwnerRowActions } from "#/client/features/owners/hooks/use-owner-row-actions";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function OwnerRowActions() {
	const { ownerIdParam, displayName, handleEdit, handleDelete } =
		useOwnerRowActions();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						className="text-muted-foreground opacity-80 transition-opacity group-hover/row:opacity-100 hover:text-foreground data-popup-open:opacity-100"
						aria-label={`คำสั่งเพิ่มเติมสำหรับ ${displayName}`}
					/>
				}
			>
				<MoreHorizontal aria-hidden="true" />
			</DropdownMenuTrigger>
			<AppDropdownMenuContent>
				<DropdownMenuGroup>
					<DropdownMenuLabel className="py-2">
						จัดการเจ้าของสัตว์เลี้ยง
					</DropdownMenuLabel>
					<DropdownMenuItem
						className="gap-2"
						render={
							<Link to="/owners/$ownerId" params={{ ownerId: ownerIdParam }} />
						}
					>
						<Eye aria-hidden="true" />
						<span>ดูประวัติเจ้าของ</span>
					</DropdownMenuItem>
					<DropdownMenuItem className="gap-2" onClick={handleEdit}>
						<PencilLine aria-hidden="true" />
						<span>แก้ไขข้อมูล</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						variant="destructive"
						className="gap-2"
						onClick={handleDelete}
					>
						<Trash2 aria-hidden="true" />
						<span>ลบข้อมูล</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</AppDropdownMenuContent>
		</DropdownMenu>
	);
}
