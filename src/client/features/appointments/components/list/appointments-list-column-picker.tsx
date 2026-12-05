import { Columns3, Lock, RotateCcw } from "lucide-react";
import { useAppointmentsListToolbar } from "#/client/features/appointments/hooks/use-appointments-list-toolbar";
import {
	AppDropdownMenuContent,
	AppDropdownMenuTrigger,
} from "#/client/shared/components/app-dropdown-menu";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppointmentsListColumnPicker() {
	const {
		isDesktop,
		columns,
		visibleColumnsCount,
		isDefaultColumns,
		toggleColumn,
		resetColumns,
	} = useAppointmentsListToolbar();

	if (!isDesktop) {
		return null;
	}

	return (
		<DropdownMenu>
			<AppDropdownMenuTrigger render={<Button type="button" variant="ghost" />}>
				<Columns3 data-icon="inline-start" aria-hidden="true" />
				<span>คอลัมน์</span>
				<Badge variant="secondary" className="tabular-nums">
					{visibleColumnsCount}
				</Badge>
			</AppDropdownMenuTrigger>
			<AppDropdownMenuContent align="end">
				<DropdownMenuGroup>
					<DropdownMenuLabel>คอลัมน์ที่แสดง</DropdownMenuLabel>
					{columns.map((column) => (
						<DropdownMenuCheckboxItem
							key={column.key}
							checked={column.checked}
							disabled={column.locked}
							closeOnClick={false}
							className="gap-2"
							onCheckedChange={() => toggleColumn(column.key)}
						>
							<span className="flex items-center gap-2">
								{column.locked ? (
									<Lock
										className="size-3 text-muted-foreground"
										aria-hidden="true"
									/>
								) : null}
								<span>{column.label}</span>
							</span>
						</DropdownMenuCheckboxItem>
					))}
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						disabled={isDefaultColumns}
						closeOnClick={false}
						className="gap-2"
						onClick={resetColumns}
					>
						<RotateCcw aria-hidden="true" />
						<span>คืนค่าเริ่มต้น</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</AppDropdownMenuContent>
		</DropdownMenu>
	);
}
