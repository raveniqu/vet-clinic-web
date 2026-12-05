import { Link } from "@tanstack/react-router";
import {
	Building2,
	Check,
	Copy,
	ExternalLink,
	MapPin,
	PawPrint,
} from "lucide-react";
import { OwnerRowProvider } from "#/client/features/owners/contexts/owner-row.context";
import { useOwnersTable } from "#/client/features/owners/hooks/use-owners-table";
import { AppDataTable } from "#/client/shared/components/app-data-table";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import {
	Avatar,
	AvatarFallback,
} from "#/client/shared/shadcn/components/ui/avatar";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
} from "#/client/shared/shadcn/components/ui/popover";
import { OwnersPdpaPopover } from "./owners-pdpa-popover";
import { OwnersTableEmpty } from "./owners-table-empty";

export function OwnersTableView() {
	const {
		table,
		isPending,
		isFetchingPlaceholder,
		getRowPresentation,
		copyTaxId,
		isTaxIdCopied,
	} = useOwnersTable();

	return (
		<AppDataTable
			table={table}
			isLoading={isPending}
			isFetchingPlaceholder={isFetchingPlaceholder}
			itemLabel="รายการ"
			emptyState={<OwnersTableEmpty />}
			renderCell={(cell) => {
				const owner = cell.row.original;
				const rowView = getRowPresentation(owner);

				if (cell.column.id === "owner") {
					return (
						<div className="flex items-center gap-4">
							<Avatar className="size-9 shrink-0">
								<AvatarFallback className="text-sm font-medium">
									{rowView.isJuristic ? (
										<Building2
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
									) : (
										rowView.initials
									)}
								</AvatarFallback>
							</Avatar>
							<div className="flex min-w-0 flex-col gap-0">
								<div className="flex items-center gap-2">
									<Link
										to="/owners/$ownerId"
										params={{ ownerId: owner.ownerId.toString() }}
										className="inline-flex items-center gap-2 text-base font-semibold group-hover/row:text-primary"
									>
										<span>{rowView.displayName}</span>
										<ExternalLink className="size-4 stroke-1 opacity-0 transition-opacity group-hover/row:opacity-100" />
									</Link>
								</div>
								<span className="font-mono text-sm text-muted-foreground">
									{owner.ownerCode}
								</span>
							</div>
						</div>
					);
				}

				if (cell.column.id === "contact") {
					return (
						<span className="font-mono text-base text-foreground">
							{rowView.formattedPhone}
						</span>
					);
				}

				if (cell.column.id === "pets") {
					return (
						<Badge variant="secondary" className="text-muted-foreground">
							<PawPrint data-icon="inline-start" aria-hidden="true" />
							<span>รอเชื่อม API</span>
						</Badge>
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
					return (
						<div className="flex items-center gap-2">
							<span className="font-mono text-sm text-foreground">
								{rowView.formattedTaxId}
							</span>
							{rowView.canCopyFullTaxId ? (
								<Button
									type="button"
									size="icon-sm"
									variant="ghost"
									aria-label={`คัดลอกเลขประจำตัวผู้เสียภาษีของ ${rowView.displayName}`}
									onClick={() => void copyTaxId(owner.ownerId, owner.taxId)}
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
						<div className="flex max-w-48 flex-col gap-0 text-sm">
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
						<span className="text-sm text-muted-foreground">—</span>
					);
				}

				if (cell.column.id === "address") {
					return rowView.addressAreaLabel ? (
						<Popover>
							<AppPopoverTrigger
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
							</AppPopoverTrigger>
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
						<span className="text-sm text-muted-foreground">
							{rowView.createdAtLabel}
						</span>
					);
				}

				return <table.FlexRender cell={cell} />;
			}}
		/>
	);
}
