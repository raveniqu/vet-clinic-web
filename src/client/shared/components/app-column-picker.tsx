import { Columns3, Lock, RotateCcw } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export interface AppColumnPickerItem<TKey extends string = string> {
	readonly key: TKey;
	readonly label: string;
	readonly checked: boolean;
	readonly locked?: boolean;
}

export interface AppColumnPickerProps<TKey extends string = string> {
	readonly columns: readonly AppColumnPickerItem<TKey>[];
	readonly visibleColumnsCount: number;
	readonly isDefaultColumns: boolean;
	readonly isDesktop: boolean;
	readonly onToggleColumn: (key: TKey) => void;
	readonly onResetColumns: () => void;
}

export function AppColumnPicker<TKey extends string = string>({
	columns,
	visibleColumnsCount,
	isDefaultColumns,
	isDesktop,
	onToggleColumn,
	onResetColumns,
}: AppColumnPickerProps<TKey>) {
	if (!isDesktop) {
		return null;
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
					/>
				}
			>
				<Columns3 data-icon="inline-start" aria-hidden="true" />
				<span className="font-light">คอลัมน์</span>
				<Badge variant="secondary">{visibleColumnsCount}</Badge>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel>คอลัมน์ที่แสดง</DropdownMenuLabel>
					{columns.map((column) => (
						<DropdownMenuCheckboxItem
							key={column.key}
							checked={column.checked}
							disabled={column.locked}
							closeOnClick={false}
							className="gap-2"
							onCheckedChange={() => onToggleColumn(column.key)}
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
						onClick={onResetColumns}
					>
						<RotateCcw aria-hidden="true" />
						<span>คืนค่าเริ่มต้น</span>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
