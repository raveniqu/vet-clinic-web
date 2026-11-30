import { cn } from "cn";
import { Eye } from "lucide-react";
import { useOwnerRowActions } from "#/client/features/owners/hooks/use-owner-row-actions";
import { AppButtonLink } from "#/client/shared/components/app-link";

export function OwnerRowActions() {
	const { ownerIdParam } = useOwnerRowActions();

	return (
		<div className="relative flex items-center justify-end">
			<div
				className={cn(
					"pointer-events-none absolute right-3 flex translate-x-1 items-center gap-1 rounded-full bg-popover/95 p-1 opacity-0 shadow-md backdrop-blur-xs transition duration-150 ease-out motion-reduce:transition-none",
					"group-hover/row:pointer-events-auto group-hover/row:translate-x-0 group-hover/row:opacity-100",
					"group-focus-within/row:pointer-events-auto group-focus-within/row:translate-x-0 group-focus-within/row:opacity-100",
					"group-has-[[data-slot=dropdown-menu-trigger][aria-expanded=true]]/row:pointer-events-auto group-has-[[data-slot=dropdown-menu-trigger][aria-expanded=true]]/row:translate-x-0 group-has-[[data-slot=dropdown-menu-trigger][aria-expanded=true]]/row:opacity-100",
					"pointer-coarse:pointer-events-auto pointer-coarse:static pointer-coarse:translate-x-0 pointer-coarse:bg-transparent pointer-coarse:p-0.5 pointer-coarse:opacity-100 pointer-coarse:shadow-none",
				)}
			>
				<AppButtonLink
					to="/owners/$ownerId"
					params={{ ownerId: ownerIdParam }}
					size="xs"
					variant="secondary"
				>
					<Eye data-icon="inline-start" aria-hidden="true" />
					<span>ดูประวัติ</span>
				</AppButtonLink>
			</div>
		</div>
	);
}
