import { createLink } from "@tanstack/react-router";
import { Button } from "../shadcn/components/ui/button";
import {
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "../shadcn/components/ui/pagination";
import {
	SidebarMenuButton,
	SidebarMenuSubButton,
} from "../shadcn/components/ui/sidebar";

export const BUTTON_TRANSLUCENT_IDLE =
	"border-0 bg-transparent shadow-md/10 inset-shadow-sm/10 dark:ring dark:ring-border";
export const BUTTON_TRANSLUCENT_HOVER =
	"bg-transparent hover:bg-transparent hover:shadow-md/10 hover:inset-shadow-sm/10 dark:hover:ring dark:hover:ring-border transition-all";
export const BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER =
	"border-destructive/15 hover:shadow-md/10 hover:inset-shadow-sm/10 hover:shadow-destructive inset-shadow-destructive hover:bg-destructive/5";

export const AppButtonLink = createLink(Button);
export const AppSidebarMenuButtonLink = createLink(SidebarMenuButton);
export const AppSidebarMenuSubButtonLink = createLink(SidebarMenuSubButton);
export const AppPaginationLink = createLink(PaginationLink);
export const AppPaginationNextLink = createLink(PaginationNext);
export const AppPaginationPreviousLink = createLink(PaginationPrevious);
