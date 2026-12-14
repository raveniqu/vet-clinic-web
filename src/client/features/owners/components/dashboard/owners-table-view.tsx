import { Link } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, MapPin, Phone } from "lucide-react";
import { OwnerRowProvider } from "#/client/features/owners/contexts/owner-row.context";
import { useOwnersTable } from "#/client/features/owners/hooks/use-owners-table";
import { WarningBadge } from "#/client/shared/components/app-badge";
import { AppDataTable } from "#/client/shared/components/app-data-table";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { OwnerPetsCell } from "./owner-pets-cell";
import { OwnerRowActions } from "./owner-row-actions";
import { OwnersPdpaPopover } from "./owners-pdpa-popover";
import { OwnersTableEmpty } from "./owners-table-empty";

export function OwnersTableView() {
	const {
		table,
		isPending,
		isFetchingPlaceholder,
		getRowPresentation,
		copyPhone,
		isPhoneCopied,
		copyTaxId,
		isTaxIdCopied,
	} = useOwnersTable();

	return (
		<AppDataTable
			table={table}
			isLoading={isPending}
			isFetchingPlaceholder={isFetchingPlaceholder}
			horizontalScrollFade
			itemLabel="รายการ"
			emptyState={<OwnersTableEmpty />}
			renderCell={(cell) => {
				const owner = cell.row.original;
				const rowView = getRowPresentation(owner);

				if (cell.column.id === "owner") {
					return (
						<div className="flex min-w-0 flex-col gap-1">
							<Link
								to="/owners/$ownerId"
								params={{ ownerId: owner.ownerId.toString() }}
								className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground transition-colors group-hover/row:text-primary focus-visible:underline focus-visible:outline-hidden"
							>
								<span className="truncate">{rowView.displayName}</span>
								<ExternalLink
									className="size-4 shrink-0 text-muted-foreground opacity-45 transition-opacity group-hover/row:text-primary group-hover/row:opacity-100"
									aria-hidden="true"
								/>
							</Link>
							<div className="flex flex-wrap items-center gap-2">
								<span className="text-xs text-muted-foreground tabular-nums">
									{owner.ownerCode}
								</span>
								{rowView.isJuristic ? (
									<Badge variant="secondary" className="text-xs font-medium">
										นิติบุคคล
									</Badge>
								) : null}
								{rowView.isEmergencyIncomplete ? (
									<WarningBadge>รอเติมประวัติ (ฉุกเฉิน)</WarningBadge>
								) : null}
							</div>
						</div>
					);
				}

				if (cell.column.id === "contact") {
					const phoneCopied = isPhoneCopied(owner.ownerId);
					return (
						<div className="flex items-center gap-2">
							<Phone
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span className="text-sm text-foreground tabular-nums">
								{rowView.formattedPhone}
							</span>
							<Button
								type="button"
								size="icon-xs"
								variant="ghost"
								className="text-muted-foreground opacity-75 transition-opacity group-hover/row:opacity-100 hover:text-foreground"
								aria-label={`คัดลอกเบอร์โทรศัพท์ของ ${rowView.displayName}`}
								onClick={() => void copyPhone(owner.ownerId, owner.phoneNumber)}
							>
								{phoneCopied ? (
									<Check className="text-primary" aria-hidden="true" />
								) : (
									<Copy aria-hidden="true" />
								)}
							</Button>
						</div>
					);
				}

				if (cell.column.id === "pets") {
					return (
						<OwnerRowProvider owner={owner}>
							<OwnerPetsCell />
						</OwnerRowProvider>
					);
				}

				if (cell.column.id === "pdpaConsent") {
					return (
						<OwnerRowProvider owner={owner}>
							<OwnersPdpaPopover />
						</OwnerRowProvider>
					);
				}

				if (cell.column.id === "taxId") {
					const taxIdCopied = isTaxIdCopied(owner.ownerId);
					const taxIdValue = owner.taxId;
					return (
						<div className="flex items-center gap-1">
							<span
								className={
									taxIdValue
										? "font-mono text-sm text-foreground tabular-nums"
										: "text-sm text-muted-foreground"
								}
							>
								{rowView.formattedTaxId}
							</span>
							{rowView.canCopyFullTaxId && taxIdValue ? (
								<Button
									type="button"
									size="icon-xs"
									variant="ghost"
									className="text-muted-foreground opacity-75 transition-opacity group-hover/row:opacity-100 hover:text-foreground"
									aria-label={`คัดลอกเลขประจำตัวผู้เสียภาษีของ ${rowView.displayName}`}
									onClick={() => void copyTaxId(owner.ownerId, taxIdValue)}
								>
									{taxIdCopied ? (
										<Check className="text-primary" aria-hidden="true" />
									) : (
										<Copy aria-hidden="true" />
									)}
								</Button>
							) : null}
						</div>
					);
				}

				if (cell.column.id === "additionalContacts") {
					return rowView.hasAdditionalContact ? (
						<div className="flex max-w-48 flex-col gap-1 text-xs">
							{owner.lineId ? (
								<span className="truncate text-muted-foreground">
									LINE: {owner.lineId}
								</span>
							) : null}
							{owner.email ? (
								<span className="truncate text-muted-foreground">
									{owner.email}
								</span>
							) : null}
						</div>
					) : (
						<span className="text-xs text-muted-foreground">—</span>
					);
				}

				if (cell.column.id === "address") {
					return rowView.addressAreaLabel ? (
						<Popover>
							<PopoverTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="h-auto min-h-8 max-w-44 justify-start gap-2 px-2 py-1 text-left font-normal"
										aria-label={`ดูที่อยู่เต็มของ ${rowView.displayName}`}
									/>
								}
							>
								<MapPin data-icon="inline-start" aria-hidden="true" />
								<span className="truncate text-sm text-foreground">
									{rowView.addressAreaLabel}
								</span>
							</PopoverTrigger>
							<AppPopoverContent align="start" className="w-80">
								<PopoverHeader className="gap-2">
									<PopoverTitle className="text-sm">
										ที่อยู่หลัก — {rowView.displayName}
									</PopoverTitle>
									<PopoverDescription className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
										{rowView.fullAddressLabel}
									</PopoverDescription>
								</PopoverHeader>
							</AppPopoverContent>
						</Popover>
					) : (
						<span className="text-sm text-muted-foreground">—</span>
					);
				}

				if (cell.column.id === "acquisitionChannel") {
					return (
						<span className="text-sm text-muted-foreground">
							{rowView.acquisitionChannelLabel}
						</span>
					);
				}

				if (cell.column.id === "createdAt") {
					return (
						<span className="text-xs text-muted-foreground tabular-nums">
							{rowView.createdAtLabel}
						</span>
					);
				}

				if (cell.column.id === "actions") {
					return (
						<OwnerRowProvider owner={owner}>
							<OwnerRowActions />
						</OwnerRowProvider>
					);
				}

				return <table.FlexRender cell={cell} />;
			}}
		/>
	);
}
