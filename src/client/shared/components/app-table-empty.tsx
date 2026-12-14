import type { LucideIcon } from "lucide-react";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export interface AppTableEmptyProps {
	readonly icon: LucideIcon;
	readonly title: string;
	readonly description: string;
	readonly showResetAction: boolean;
	readonly onResetFilters: () => void;
	readonly resetLabel?: string;
}

export function AppTableEmpty({
	icon: Icon,
	title,
	description,
	showResetAction,
	onResetFilters,
	resetLabel = "ล้างคำค้นหา",
}: AppTableEmptyProps) {
	return (
		<Empty className="px-6 py-10">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<Icon aria-hidden="true" />
				</EmptyMedia>
				<EmptyTitle className="text-base">{title}</EmptyTitle>
				<EmptyDescription className="text-sm leading-relaxed">
					{description}
				</EmptyDescription>
			</EmptyHeader>
			{showResetAction ? (
				<EmptyContent>
					<Button
						type="button"
						size="sm"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={onResetFilters}
					>
						{resetLabel}
					</Button>
				</EmptyContent>
			) : null}
		</Empty>
	);
}
