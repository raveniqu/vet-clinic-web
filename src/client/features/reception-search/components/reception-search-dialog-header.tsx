import { Search, X } from "lucide-react";
import { useReceptionSearchDialog } from "#/client/features/reception-search/hooks/use-reception-search-dialog";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";

export function ReceptionSearchDialogHeader() {
	const {
		query,
		hasQuery,
		scope,
		counts,
		searchInputRef,
		handleQueryChange,
		handleClearQuery,
		handleScopeChange,
		handleInputKeyDown,
	} = useReceptionSearchDialog();

	return (
		<div className="flex flex-col gap-3 p-4">
			<DialogHeader className="gap-1 pr-8">
				<DialogTitle className="flex items-center gap-2 text-base font-semibold">
					<Search className="size-4 text-primary" aria-hidden="true" />
					<span>ค้นหานัดหมายและคิว</span>
				</DialogTitle>
				<DialogDescription className="text-xs leading-relaxed text-muted-foreground">
					ค้นหาใบนัดหมายทุกวัน สัตว์เลี้ยง เจ้าของ เบอร์โทร รวมถึงคิวตรวจประจำวัน
				</DialogDescription>
			</DialogHeader>

			<AppInputGroup>
				<InputGroupAddon align="inline-start">
					<Search className="size-4 text-muted-foreground" aria-hidden="true" />
				</InputGroupAddon>
				<AppInputGroupInput
					ref={searchInputRef}
					type="search"
					value={query}
					onChange={handleQueryChange}
					onKeyDown={handleInputKeyDown}
					placeholder="ชื่อสัตว์, เจ้าของ, เบอร์โทร, เลขนัด (APT-...) หรือเลขคิว (Q-...)"
					aria-label="ค้นหานัดหมายทั้งหมดและคิวตรวจ"
					className="text-xs placeholder:text-xs md:text-sm md:placeholder:text-sm"
				/>
				{hasQuery ? (
					<InputGroupAddon align="inline-end">
						<InputGroupButton
							type="button"
							size="icon-xs"
							onClick={handleClearQuery}
							aria-label="ล้างคำค้นหา"
						>
							<X className="size-4" aria-hidden="true" />
						</InputGroupButton>
					</InputGroupAddon>
				) : null}
			</AppInputGroup>

			<Tabs value={scope} onValueChange={handleScopeChange}>
				<AppTabsList className="w-full justify-start">
					<AppTabsTrigger value="ALL" className="gap-2 text-xs md:text-sm">
						<span>ทั้งหมด</span>
						<Badge variant="ghost" className="tabular-nums">
							{counts.all}
						</Badge>
					</AppTabsTrigger>
					<AppTabsTrigger
						value="APPOINTMENTS"
						className="gap-2 text-xs md:text-sm"
					>
						<span>นัดหมาย</span>
						<Badge variant="secondary" className="tabular-nums">
							{counts.appointments}
						</Badge>
					</AppTabsTrigger>
					<AppTabsTrigger value="QUEUES" className="gap-2 text-xs md:text-sm">
						<span>คิววันนี้</span>
						<Badge variant="secondary" className="tabular-nums">
							{counts.queues}
						</Badge>
					</AppTabsTrigger>
				</AppTabsList>
			</Tabs>
		</div>
	);
}
