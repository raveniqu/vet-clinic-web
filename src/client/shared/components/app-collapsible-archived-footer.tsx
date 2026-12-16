import { ChevronDown, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { AppCardFooter } from "#/client/shared/components/app-card";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export interface AppCollapsibleArchivedItem {
	readonly key: string | number;
	readonly title: string;
	readonly badges?: readonly string[];
	readonly description: ReactNode;
	readonly meta?: string;
	readonly onClick?: () => void;
}

export interface AppCollapsibleArchivedFooterProps {
	readonly triggerPrefix: string;
	readonly items: readonly AppCollapsibleArchivedItem[];
}

export function AppCollapsibleArchivedFooter({
	triggerPrefix,
	items,
}: AppCollapsibleArchivedFooterProps) {
	if (items.length === 0) {
		return null;
	}

	return (
		<AppCardFooter className="flex-col items-stretch">
			<Collapsible className="w-full">
				<CollapsibleTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="w-full justify-between px-1 text-muted-foreground hover:bg-transparent hover:text-foreground"
						/>
					}
				>
					<span>
						{triggerPrefix} (
						<span className="tabular-nums">{items.length}</span> รายการ)
					</span>
					<ChevronDown
						data-icon="inline-end"
						aria-hidden="true"
						className="transition-transform duration-200 in-data-open:rotate-180 motion-reduce:transition-none"
					/>
				</CollapsibleTrigger>

				<CollapsibleContent className="pt-4">
					<ItemGroup className="gap-2">
						{items.map((item) => (
							<Item
								key={item.key}
								variant="muted"
								size="sm"
								render={
									item.onClick ? (
										<button type="button" onClick={item.onClick} />
									) : undefined
								}
								className={
									item.onClick
										? "w-full cursor-pointer justify-between gap-4 text-left hover:bg-muted"
										: "gap-4"
								}
							>
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="line-clamp-none flex-wrap gap-2 text-muted-foreground">
										<span>{item.title}</span>
										{item.badges?.map((badgeLabel) => (
											<GhostBadge key={badgeLabel}>{badgeLabel}</GhostBadge>
										))}
									</ItemTitle>
									<ItemDescription className="line-clamp-2 leading-relaxed">
										{item.description}
									</ItemDescription>
									{item.meta ? (
										<span className="text-xs leading-relaxed text-muted-foreground tabular-nums">
											{item.meta}
										</span>
									) : null}
								</ItemContent>
								{item.onClick ? (
									<ChevronRight
										className="size-4 shrink-0 text-muted-foreground"
										aria-hidden="true"
									/>
								) : null}
							</Item>
						))}
					</ItemGroup>
				</CollapsibleContent>
			</Collapsible>
		</AppCardFooter>
	);
}
