import { Link } from "@tanstack/react-router";
import { Eye, MoreHorizontal, PencilLine, Trash2 } from "lucide-react";
import { usePetRowActions } from "#/client/features/pets/hooks/use-pet-row-actions";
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

export function PetRowActions() {
	const { pet, petIdParam, canEdit, handleEdit, handleDelete } =
		usePetRowActions();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						className="text-muted-foreground opacity-80 transition-opacity group-hover/row:opacity-100 hover:text-foreground data-popup-open:opacity-100"
						aria-label={`คำสั่งเพิ่มเติมสำหรับ ${pet.petName}`}
					/>
				}
			>
				<MoreHorizontal aria-hidden="true" />
			</DropdownMenuTrigger>
			<AppDropdownMenuContent>
				<DropdownMenuGroup>
					<DropdownMenuLabel className="py-2">
						จัดการข้อมูลสัตว์เลี้ยง
					</DropdownMenuLabel>
					<DropdownMenuItem
						className="gap-2"
						render={<Link to="/pets/$petId" params={{ petId: petIdParam }} />}
					>
						<Eye aria-hidden="true" />
						<span>ดูประวัติสัตว์เลี้ยง</span>
					</DropdownMenuItem>
					{canEdit ? (
						<DropdownMenuItem className="gap-2" onClick={handleEdit}>
							<PencilLine aria-hidden="true" />
							<span>แก้ไขข้อมูล</span>
						</DropdownMenuItem>
					) : null}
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
