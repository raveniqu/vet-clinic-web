import { cn } from "cn";
import { ChevronDown, Palette } from "lucide-react";
import { useAppointmentServiceLegend } from "#/client/features/appointments/hooks/appointment/use-appointment-service-legend";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";

export function AppointmentServiceLegend() {
	const { legendItems } = useAppointmentServiceLegend();

	return (
		<>
			{/* Inline Legend on xl+ */}
			<ul
				aria-label="ความหมายสีตามประเภทบริการ"
				className="hidden flex-wrap items-center justify-end gap-x-3 gap-y-1 xl:flex"
			>
				{legendItems.map((item) => (
					<li key={item.type} className="flex items-center gap-1">
						<span
							className={cn("size-2 shrink-0 rounded-full", item.badgeDotClass)}
							aria-hidden="true"
						/>
						<span className="text-xs whitespace-nowrap text-muted-foreground">
							{item.label}
						</span>
					</li>
				))}
			</ul>

			{/* Compact Popover on < xl */}
			<div className="xl:hidden">
				<Popover>
					<PopoverTrigger
						render={
							<Button
								type="button"
								variant="ghost"
								size="sm"
								aria-label="ดูความหมายสีตามประเภทบริการ"
								className={cn(BUTTON_TRANSLUCENT_HOVER, "shrink-0 gap-2")}
							/>
						}
					>
						<Palette
							data-icon="inline-start"
							className="text-muted-foreground"
							aria-hidden="true"
						/>
						<span>สีบริการ</span>
						<ChevronDown
							data-icon="inline-end"
							className="text-muted-foreground"
							aria-hidden="true"
						/>
					</PopoverTrigger>

					<AppPopoverContent
						side="top"
						align="end"
						className="w-80 bg-popover/95 p-4"
					>
						<PopoverHeader className="gap-1">
							<PopoverTitle className="text-sm font-semibold">
								สีตามประเภทบริการ
							</PopoverTitle>
							<PopoverDescription className="text-xs leading-relaxed">
								ความหมายสีแถบด้านข้างและการ์ดนัดหมายแต่ละประเภท
							</PopoverDescription>
						</PopoverHeader>

						<ul className="grid grid-cols-2 gap-2 pt-3">
							{legendItems.map((item) => (
								<li
									key={item.type}
									className="flex min-w-0 items-center gap-2 text-xs"
								>
									<span
										className={cn(
											"size-2 shrink-0 rounded-full",
											item.badgeDotClass,
										)}
										aria-hidden="true"
									/>
									<span className="truncate text-muted-foreground">
										{item.label}
									</span>
								</li>
							))}
						</ul>
					</AppPopoverContent>
				</Popover>
			</div>
		</>
	);
}
