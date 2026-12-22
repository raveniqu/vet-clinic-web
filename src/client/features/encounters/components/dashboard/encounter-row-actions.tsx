import {
	FileText,
	MoreHorizontal,
	PawPrint,
	Printer,
	Stethoscope,
	XCircle,
} from "lucide-react";
import { useEncounterRowActions } from "#/client/features/encounters/hooks/use-encounter-row-actions";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function EncounterRowActions() {
	const {
		encounter,
		canOpenWorkspace,
		canCancel,
		canPrint,
		canViewPetProfile,
		isReadOnlyMode,
		openWorkspace,
		openPrintSheet,
		requestCancel,
		openPetProfile,
	} = useEncounterRowActions();

	return (
		<div className="flex items-center justify-end gap-1">
			{canOpenWorkspace ? (
				<Button
					type="button"
					variant="ghost"
					size="xs"
					onClick={openWorkspace}
					className={`gap-1 ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<Stethoscope aria-hidden="true" />
					<span>เปิดตรวจ</span>
				</Button>
			) : isReadOnlyMode && canPrint ? (
				<Button
					type="button"
					variant="ghost"
					size="xs"
					onClick={openPrintSheet}
					className={`gap-1 ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<Printer aria-hidden="true" />
					<span>พิมพ์เอกสาร</span>
				</Button>
			) : null}

			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							size="icon-xs"
							variant="ghost"
							className="text-muted-foreground opacity-80 transition-opacity group-hover/row:opacity-100 hover:text-foreground data-popup-open:opacity-100"
							aria-label={`คำสั่งเพิ่มเติมสำหรับ ${encounter.encounterNumber}`}
						/>
					}
				>
					<MoreHorizontal aria-hidden="true" />
				</DropdownMenuTrigger>
				<AppDropdownMenuContent align="end">
					<DropdownMenuGroup>
						{canOpenWorkspace ? (
							<DropdownMenuItem className="gap-2" onClick={openWorkspace}>
								<Stethoscope aria-hidden="true" />
								<span>เปิดหน้าตรวจรักษา</span>
							</DropdownMenuItem>
						) : null}
						{canPrint ? (
							<DropdownMenuItem className="gap-2" onClick={openPrintSheet}>
								<FileText aria-hidden="true" />
								<span>พิมพ์เอกสารแพทย์</span>
							</DropdownMenuItem>
						) : null}
						{canViewPetProfile ? (
							<DropdownMenuItem className="gap-2" onClick={openPetProfile}>
								<PawPrint aria-hidden="true" />
								<span>เปิดโปรไฟล์สัตว์เลี้ยง</span>
							</DropdownMenuItem>
						) : null}
					</DropdownMenuGroup>

					{canCancel ? (
						<>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<DropdownMenuItem
									variant="destructive"
									className="gap-2"
									onClick={requestCancel}
								>
									<XCircle aria-hidden="true" />
									<span>ยกเลิกเคส</span>
								</DropdownMenuItem>
							</DropdownMenuGroup>
						</>
					) : null}
				</AppDropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
