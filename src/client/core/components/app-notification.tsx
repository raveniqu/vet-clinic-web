import { Link } from "@tanstack/react-router";
import { Bell, Calendar, Syringe } from "lucide-react";
import {
	AppDropdownMenuContent,
	AppDropdownMenuTrigger,
} from "#/client/shared/components/app-dropdown-menu";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuItem,
	DropdownMenuSeparator,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppNotification() {
	return (
		<DropdownMenu>
			<AppDropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						size="icon-sm"
						className="ml-auto"
						aria-label="การแจ้งเตือน"
					/>
				}
			>
				<div className="relative">
					<Bell className="size-4" />
					<span className="absolute top-0 size-1.5 rounded-full bg-destructive" />
				</div>
			</AppDropdownMenuTrigger>
			<AppDropdownMenuContent
				className="flex w-fit min-w-60 flex-col"
				align="end"
			>
				<div className="flex items-center justify-between py-2 pl-2">
					<p className="text-sm font-medium">การแจ้งเตือน</p>
					<Button size="sm" variant="link" className="text-muted-foreground">
						อ่านทั้งหมดแล้ว
					</Button>
				</div>
				<DropdownMenuSeparator />
				<DropdownMenuItem className="rounded-xl! pl-2 hover:bg-primary/10!">
					<span className="rounded-full bg-primary/10 p-2">
						<Calendar />
					</span>
					<div className="flex max-w-48 flex-col gap-0">
						<p className="truncate text-sm">แจ้งเตือนนัดหมายตรวจสุขภาพ</p>
						<small className="text-xs text-muted-foreground">12 นาทีที่แล้ว</small>
					</div>
				</DropdownMenuItem>
				<DropdownMenuItem className="rounded-xl! pl-2 hover:bg-primary/10!">
					<span className="rounded-full bg-primary/10 p-2">
						<Syringe />
					</span>
					<div className="flex max-w-48 flex-col gap-0">
						<p className="truncate text-sm">แจ้งเตือนยาและเวชภัณฑ์ใกล้หมด</p>
						<small className="text-xs text-muted-foreground">12 นาทีที่แล้ว</small>
					</div>
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<div className="flex items-center justify-center py-2">
					<Link to="." className="text-sm text-primary">
						ดูการแจ้งเตือนทั้งหมด
					</Link>
				</div>
			</AppDropdownMenuContent>
		</DropdownMenu>
	);
}
