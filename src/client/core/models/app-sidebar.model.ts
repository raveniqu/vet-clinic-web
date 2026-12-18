import type { LucideIcon } from "lucide-react";

export type AppSidebarBadgeTone = "default" | "warning" | "destructive";

export type AppSidebarBadge = {
	count?: number;
	isLoading?: boolean;
	tone?: AppSidebarBadgeTone;
};

export type AppSidebarSubMenuItem = {
	id: string;
	title: string;
	href: string;
	exact?: boolean;
	badge?: AppSidebarBadge;
};

export type AppSidebarMenuItem = {
	id: string;
	title: string;
	href: string;
	icon: LucideIcon;
	exact?: boolean;
	items?: AppSidebarSubMenuItem[];
	badge?: AppSidebarBadge;
	activePathPrefix?: string;
};
