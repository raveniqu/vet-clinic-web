import { Check, Pencil, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { useOwnerPdpaPopover } from "#/client/features/owners/hooks/use-owner-pdpa-popover";
import {
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function OwnersPdpaPopover() {
	const { isOpen, setIsOpen, displayName, pdpa, handleEditConsent } =
		useOwnerPdpaPopover();

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<AppPopoverTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="h-auto gap-2 rounded-full p-0 hover:bg-transparent aria-expanded:bg-transparent"
						aria-label={`ตรวจสอบรายละเอียดความยินยอม PDPA ของ ${displayName}`}
					/>
				}
			>
				{pdpa.isFullConsent ? (
					<SuccessBadge>
						<ShieldCheck data-icon="inline-start" aria-hidden="true" />
						<span>{pdpa.badgeLabel}</span>
					</SuccessBadge>
				) : (
					<WarningBadge>
						<ShieldAlert data-icon="inline-start" aria-hidden="true" />
						<span>{pdpa.badgeLabel}</span>
					</WarningBadge>
				)}
			</AppPopoverTrigger>
			<AppPopoverContent align="start" className="w-76 gap-4">
				<PopoverHeader className="gap-2">
					<PopoverTitle className="text-sm">สถานะความยินยอม PDPA</PopoverTitle>
					<PopoverDescription className="text-sm leading-relaxed">
						ยินยอมแล้ว {pdpa.grantedCount} จาก {pdpa.totalCount} รายการ
					</PopoverDescription>
				</PopoverHeader>
				<Separator />
				<ul className="flex flex-col gap-2 text-sm">
					{pdpa.items.map((item) => (
						<li
							key={item.key}
							className="flex items-center justify-between gap-2"
						>
							<span className="flex items-center gap-2 text-foreground">
								{item.granted ? (
									<Check className="size-4 text-primary" aria-hidden="true" />
								) : (
									<X
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
								)}
								<span>{item.label}</span>
							</span>
							<span
								className={
									item.granted
										? "font-medium text-foreground"
										: "text-muted-foreground"
								}
							>
								{item.granted ? "ยินยอม" : "ไม่ยินยอม"}
							</span>
						</li>
					))}
				</ul>
				<Separator />
				<Button
					type="button"
					size="sm"
					variant="outline"
					className="w-full"
					onClick={handleEditConsent}
				>
					<Pencil data-icon="inline-start" aria-hidden="true" />
					<span>แก้ไขความยินยอม</span>
				</Button>
			</AppPopoverContent>
		</Popover>
	);
}
