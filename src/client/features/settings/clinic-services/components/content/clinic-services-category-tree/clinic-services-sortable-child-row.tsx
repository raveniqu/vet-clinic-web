import { cn } from "cn";
import { CornerDownRight, GripVertical } from "lucide-react";
import { memo } from "react";
import { useClinicServicesSortableChildRow } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-sortable-child-row";
import { GhostBadge } from "#/client/shared/components/app-badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

function ClinicServicesSortableChildRowBase() {
	const {
		node,
		canReorderChild,
		isDragging,
		attributes,
		listeners,
		setNodeRef,
		style,
		handleOpen,
	} = useClinicServicesSortableChildRow();

	return (
		<div
			ref={setNodeRef}
			style={style}
			className={cn(
				"motion-reduce:transition-none!",
				isDragging && "relative z-20",
			)}
		>
			<Item
				variant="muted"
				className={cn(
					"group/row flex-nowrap gap-2",
					isDragging && "opacity-40",
				)}
			>
				{canReorderChild ? (
					<button
						type="button"
						{...attributes}
						{...listeners}
						aria-label={`ลากเพื่อจัดลำดับหมวดย่อย${node.category.categoryName}`}
						className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground transition-colors select-none hover:bg-background/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
					>
						<CornerDownRight
							className={cn(
								"size-4",
								isDragging
									? "hidden"
									: "block group-focus-within/row:hidden group-hover/row:hidden",
							)}
							aria-hidden="true"
						/>
						<GripVertical
							className={cn(
								"size-4",
								isDragging
									? "block"
									: "hidden group-focus-within/row:block group-hover/row:block",
							)}
							aria-hidden="true"
						/>
					</button>
				) : (
					<ItemMedia variant="icon" className="size-8 shrink-0">
						<CornerDownRight
							className="size-4 text-muted-foreground"
							aria-hidden="true"
						/>
					</ItemMedia>
				)}

				<Button
					type="button"
					variant="ghost"
					onClick={handleOpen}
					className="flex h-auto min-w-0 flex-1 justify-start gap-3 p-0 text-left whitespace-normal hover:bg-transparent"
				>
					<ItemContent className="min-w-0 gap-1">
						<div className="flex flex-wrap items-center gap-2">
							<ItemTitle className="text-sm font-medium text-foreground">
								{node.category.categoryName}
							</ItemTitle>
						</div>
						<ItemDescription className="text-xs leading-relaxed">
							หมวดย่อย
							{node.category.description
								? ` · ${node.category.description}`
								: ""}
						</ItemDescription>
					</ItemContent>
					<ItemActions className="shrink-0 gap-2">
						<GhostBadge className="tabular-nums">
							{node.directServiceCount} บริการ
						</GhostBadge>
					</ItemActions>
				</Button>
			</Item>
		</div>
	);
}

export const ClinicServicesSortableChildRow = memo(
	ClinicServicesSortableChildRowBase,
);
