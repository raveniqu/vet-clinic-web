import { cn } from "cn";
import { Loader2 } from "lucide-react";
import type { AppSidebarBadge } from "#/client/core/models/app-sidebar.model";
import { SidebarMenuBadge } from "#/client/shared/shadcn/components/ui/sidebar";

const BADGE_TONE_CLASSES = {
	default: "bg-secondary text-secondary-foreground",
	warning: "bg-warning/15 text-warning",
	destructive: "bg-destructive/15 text-destructive",
} as const;

export function AppSidebarMenuBadge({ badge }: { badge?: AppSidebarBadge }) {
	if (!badge) return null;
	if (!badge.isLoading && (badge.count === undefined || badge.count <= 0)) {
		return null;
	}

	const tone = badge.tone ?? "default";

	return (
		<SidebarMenuBadge className={cn("px-2", BADGE_TONE_CLASSES[tone])}>
			{badge.isLoading ? (
				<Loader2 className="mx-1 size-3 animate-spin" aria-hidden="true" />
			) : (
				badge.count
			)}
		</SidebarMenuBadge>
	);
}
