import {
	deepEqual,
	defaultParseSearch,
	useLocation,
} from "@tanstack/react-router";
import { useCallback, useEffect, useMemo } from "react";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useAppSidebarAccordionContext } from "../contexts/app-sidebar-accordion.context";
import type { AppSidebarMenuItem } from "../models/app-sidebar.model";

export function parseMenuHref(href: string) {
	const [pathname, searchStr] = href.split("?");
	const search = searchStr ? defaultParseSearch(searchStr) : undefined;
	return {
		to: pathname,
		search,
		hasSearch: Boolean(searchStr),
	};
}

function normalizePath(path: string) {
	if (path.length > 1 && path.endsWith("/")) {
		return path.slice(0, -1);
	}
	return path;
}

export function isMenuHrefActive(
	currentPathname: string,
	currentSearch: unknown,
	href: string,
	exact = false,
) {
	const parsed = parseMenuHref(href);
	const normalizedCurrent = normalizePath(currentPathname);
	const normalizedTarget = normalizePath(parsed.to);

	const matchesPath = exact
		? normalizedCurrent === normalizedTarget
		: normalizedCurrent === normalizedTarget ||
			normalizedCurrent.startsWith(`${normalizedTarget}/`);

	if (!matchesPath) return false;
	if (parsed.hasSearch) {
		return deepEqual(currentSearch, parsed.search, true);
	}
	return true;
}

export function useAppSidebarMenus(menus: AppSidebarMenuItem[]) {
	const location = useLocation();
	const { isMobile, setOpenMobile, state } = useSidebar();
	const { openGroupId, setOpenGroupId } = useAppSidebarAccordionContext();

	const collapsibleGroupIds = useMemo(
		() =>
			new Set(
				menus
					.filter((menu) => (menu.items?.length ?? 0) > 0)
					.map((menu) => menu.id),
			),
		[menus],
	);

	const activeGroupId = useMemo(() => {
		const matchedGroup = menus.find((menu) =>
			menu.items?.some((item) =>
				isMenuHrefActive(
					location.pathname,
					location.search,
					item.href,
					item.exact,
				),
			),
		);
		return matchedGroup?.id ?? null;
	}, [menus, location.pathname, location.search]);

	useEffect(() => {
		if (!location.pathname) return;
		if (activeGroupId) {
			setOpenGroupId(activeGroupId);
			return;
		}
		if (collapsibleGroupIds.size > 0) {
			setOpenGroupId((prev) =>
				prev && collapsibleGroupIds.has(prev) ? null : prev,
			);
		}
	}, [activeGroupId, collapsibleGroupIds, location.pathname, setOpenGroupId]);

	const handleOpenChange = useCallback(
		(groupId: string, nextOpen: boolean) => {
			setOpenGroupId(nextOpen ? groupId : null);
		},
		[setOpenGroupId],
	);

	const isGroupOpen = useCallback(
		(groupId: string) => openGroupId === groupId,
		[openGroupId],
	);

	const hasActiveChild = useCallback(
		(menu: AppSidebarMenuItem) =>
			menu.items?.some((item) =>
				isMenuHrefActive(
					location.pathname,
					location.search,
					item.href,
					item.exact,
				),
			) ?? false,
		[location.pathname, location.search],
	);

	const isItemActive = useCallback(
		(href: string, exact = false) =>
			isMenuHrefActive(location.pathname, location.search, href, exact),
		[location.pathname, location.search],
	);

	const isMenuActive = useCallback(
		(menu: AppSidebarMenuItem) => {
			if (menu.activePathPrefix) {
				const normalizedCurrent = normalizePath(location.pathname);
				const normalizedPrefix = normalizePath(menu.activePathPrefix);
				if (
					normalizedCurrent === normalizedPrefix ||
					normalizedCurrent.startsWith(`${normalizedPrefix}/`)
				) {
					return true;
				}
			}
			return isMenuHrefActive(
				location.pathname,
				location.search,
				menu.href,
				menu.exact,
			);
		},
		[location.pathname, location.search],
	);

	const handleNavigate = useCallback(() => {
		if (isMobile) {
			setOpenMobile(false);
		}
	}, [isMobile, setOpenMobile]);

	return {
		isCollapsedIconMode: state === "collapsed" && !isMobile,
		isGroupOpen,
		hasActiveChild,
		isItemActive,
		isMenuActive,
		handleOpenChange,
		handleNavigate,
	};
}
