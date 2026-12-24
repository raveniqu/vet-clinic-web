import {
	ArrowLeftRight,
	CheckCircle2,
	FilePenLine,
	FileText,
	HeartCrack,
	Hourglass,
	MoreHorizontal,
	PawPrint,
	Play,
	Receipt,
	UserRound,
	XCircle,
} from "lucide-react";
import { useEncounterHeaderActions } from "#/client/features/encounters/hooks/use-encounter-header-actions";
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

export function EncounterHeaderActions() {
	const {
		isMobile,
		secondaryActionSize,
		isTransitioningStatus,
		primaryMeta,
		canTriggerPrimary,
		handlePrimaryAction,
		showHoldResults,
		handleHoldResults,
		showReadyDischarge,
		handleSendReadyDischarge,
		canPrint,
		handleOpenPrintDocuments,
		showAddAmendmentShortcut,
		handleJumpToAmendments,
		canPivotType,
		handleOpenAdaptivePivot,
		canCancelEncounter,
		handleRequestCancel,
		canMarkDeceased,
		handleOpenMarkDeceased,
		canNavigatePetProfile,
		handleGoPetProfile,
		canNavigateOwnerProfile,
		handleGoOwnerProfile,
	} = useEncounterHeaderActions();

	const hasNavigationOrPivotGroup =
		canPivotType || canNavigatePetProfile || canNavigateOwnerProfile;
	const hasDestructiveGroup = canMarkDeceased || canCancelEncounter;
	const hasOverflowMenu = hasNavigationOrPivotGroup || hasDestructiveGroup;

	return (
		<>
			{showHoldResults ? (
				<Button
					type="button"
					size={secondaryActionSize}
					variant="outline"
					className={BUTTON_TRANSLUCENT_HOVER}
					disabled={isTransitioningStatus}
					onClick={() => void handleHoldResults()}
				>
					<Hourglass aria-hidden="true" />
					<span className="sr-only md:not-sr-only">พักคิวรอผลตรวจ</span>
				</Button>
			) : null}

			{showReadyDischarge ? (
				<Button
					type="button"
					size={secondaryActionSize}
					variant="outline"
					className={BUTTON_TRANSLUCENT_HOVER}
					disabled={isTransitioningStatus}
					onClick={() => void handleSendReadyDischarge()}
				>
					<Receipt aria-hidden="true" />
					<span className="sr-only md:not-sr-only">ส่งคิดเงินก่อน</span>
				</Button>
			) : null}

			{canPrint ? (
				<Button
					type="button"
					size={secondaryActionSize}
					variant="outline"
					className={BUTTON_TRANSLUCENT_HOVER}
					onClick={handleOpenPrintDocuments}
				>
					<FileText aria-hidden="true" />
					<span className="sr-only md:not-sr-only">พิมพ์เอกสาร</span>
				</Button>
			) : null}

			{showAddAmendmentShortcut ? (
				<Button
					type="button"
					size={secondaryActionSize}
					variant="outline"
					className={BUTTON_TRANSLUCENT_HOVER}
					onClick={handleJumpToAmendments}
				>
					<FilePenLine aria-hidden="true" />
					<span className="sr-only md:not-sr-only">บันทึกแก้ไขเพิ่มเติม</span>
				</Button>
			) : null}

			{primaryMeta && canTriggerPrimary ? (
				<Button
					type="button"
					size={isMobile ? "sm" : "default"}
					variant="default"
					disabled={isTransitioningStatus}
					onClick={() => void handlePrimaryAction()}
				>
					{primaryMeta.kind === "pos" ? (
						<Receipt aria-hidden="true" />
					) : primaryMeta.kind === "transition" ? (
						<Play aria-hidden="true" />
					) : (
						<CheckCircle2 aria-hidden="true" />
					)}
					<span>{primaryMeta.label}</span>
				</Button>
			) : null}

			{hasOverflowMenu ? (
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								type="button"
								size="icon"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_HOVER}
								aria-label="ตัวเลือกเพิ่มเติม"
							/>
						}
					>
						<MoreHorizontal aria-hidden="true" />
						<span className="sr-only">ตัวเลือกเพิ่มเติม</span>
					</DropdownMenuTrigger>
					<AppDropdownMenuContent align="end">
						{hasNavigationOrPivotGroup ? (
							<DropdownMenuGroup>
								{canPivotType ? (
									<DropdownMenuItem
										className="gap-2"
										onClick={handleOpenAdaptivePivot}
									>
										<ArrowLeftRight aria-hidden="true" />
										<span>เปลี่ยนประเภทเคสระหว่างตรวจ</span>
									</DropdownMenuItem>
								) : null}
								{canNavigatePetProfile ? (
									<DropdownMenuItem
										className="gap-2"
										onClick={handleGoPetProfile}
									>
										<PawPrint aria-hidden="true" />
										<span>เปิดโปรไฟล์สัตว์เลี้ยง</span>
									</DropdownMenuItem>
								) : null}
								{canNavigateOwnerProfile ? (
									<DropdownMenuItem
										className="gap-2"
										onClick={handleGoOwnerProfile}
									>
										<UserRound aria-hidden="true" />
										<span>เปิดโปรไฟล์เจ้าของสัตว์</span>
									</DropdownMenuItem>
								) : null}
							</DropdownMenuGroup>
						) : null}

						{hasNavigationOrPivotGroup && hasDestructiveGroup ? (
							<DropdownMenuSeparator />
						) : null}

						{hasDestructiveGroup ? (
							<DropdownMenuGroup>
								{canMarkDeceased ? (
									<DropdownMenuItem
										variant="destructive"
										className="gap-2"
										onClick={handleOpenMarkDeceased}
									>
										<HeartCrack aria-hidden="true" />
										<span>แจ้งสัตว์เลี้ยงเสียชีวิต</span>
									</DropdownMenuItem>
								) : null}
								{canCancelEncounter ? (
									<DropdownMenuItem
										variant="destructive"
										className="gap-2"
										onClick={handleRequestCancel}
									>
										<XCircle aria-hidden="true" />
										<span>ยกเลิกเคสตรวจรักษา</span>
									</DropdownMenuItem>
								) : null}
							</DropdownMenuGroup>
						) : null}
					</AppDropdownMenuContent>
				</DropdownMenu>
			) : null}
		</>
	);
}
