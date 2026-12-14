import type { LucideIcon } from "lucide-react";
import { AlertCircle, RotateCw, Search } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Card } from "#/client/shared/shadcn/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export interface AppMobileEmptyStateProps {
	readonly isEmptyDataset: boolean;
	readonly isSearchIdle: boolean;
	readonly isPending: boolean;
	readonly isError: boolean;
	readonly isEmptyResults: boolean;
	readonly emptyDataset: {
		readonly icon: LucideIcon;
		readonly title: string;
		readonly description: string;
		readonly actionIcon: LucideIcon;
		readonly actionLabel: string;
		readonly onAction: () => void;
	};
	readonly searchIdle: {
		readonly title: string;
		readonly description: string;
		readonly onFocusSearch: () => void;
	};
	readonly errorState: {
		readonly title: string;
		readonly description: string;
		readonly onRetry: () => void;
		readonly useGhostRetry?: boolean;
	};
	readonly emptyResults: {
		readonly icon: LucideIcon;
		readonly title: string;
		readonly description: string;
		readonly onClear: () => void;
	};
	readonly skeletonClassName?: string;
}

export function AppMobileEmptyState({
	isEmptyDataset,
	isSearchIdle,
	isPending,
	isError,
	isEmptyResults,
	emptyDataset,
	searchIdle,
	errorState,
	emptyResults,
	skeletonClassName = "h-44 w-full rounded-2xl",
}: AppMobileEmptyStateProps) {
	if (isEmptyDataset) {
		const EmptyIcon = emptyDataset.icon;
		const ActionIcon = emptyDataset.actionIcon;
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<EmptyIcon aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">{emptyDataset.title}</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							{emptyDataset.description}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={emptyDataset.onAction}>
							<ActionIcon data-icon="inline-start" aria-hidden="true" />
							<span>{emptyDataset.actionLabel}</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isSearchIdle) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Search aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">{searchIdle.title}</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							{searchIdle.description}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={searchIdle.onFocusSearch}>
							<Search data-icon="inline-start" aria-hidden="true" />
							<span>เริ่มพิมพ์ค้นหา</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isPending) {
		return (
			<div className="col-span-full flex flex-col gap-4">
				<Skeleton className={skeletonClassName} />
				<Skeleton className={skeletonClassName} />
				<Skeleton className={skeletonClassName} />
			</div>
		);
	}

	if (isError) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<AlertCircle aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">{errorState.title}</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							{errorState.description}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant={errorState.useGhostRetry ? "ghost" : "outline"}
							className={
								errorState.useGhostRetry ? BUTTON_TRANSLUCENT_HOVER : undefined
							}
							onClick={errorState.onRetry}
						>
							<RotateCw data-icon="inline-start" aria-hidden="true" />
							<span>ลองใหม่</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isEmptyResults) {
		const NoResultIcon = emptyResults.icon;
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<NoResultIcon aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">{emptyResults.title}</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							{emptyResults.description}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={emptyResults.onClear}
						>
							ล้างคำค้นหา
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	return null;
}
