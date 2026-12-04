import {
	ACQUISITION_CHANNEL_FILTER_ITEMS,
	useOwnersAcquisitionChannelFilter,
} from "#/client/features/owners/hooks/use-owners-acquisition-channel-filter";
import {
	AppSelectContent,
	AppSelectTrigger,
} from "#/client/shared/components/app-select";
import {
	Select,
	SelectGroup,
	SelectItem,
	SelectValue,
} from "#/client/shared/shadcn/components/ui/select";

export function OwnersAcquisitionChannelFilter() {
	const { selectedAcquisitionChannel, handleAcquisitionChannelChange } =
		useOwnersAcquisitionChannelFilter();

	return (
		<Select
			value={selectedAcquisitionChannel}
			items={ACQUISITION_CHANNEL_FILTER_ITEMS}
			onValueChange={handleAcquisitionChannelChange}
		>
			<AppSelectTrigger
				size="sm"
				aria-label="กรองตามช่องทางที่รู้จักคลินิก"
				className="gap-2 text-sm shadow-md/10 inset-shadow-sm/10 *:data-[slot=select-value]:gap-2"
			>
				<SelectValue />
			</AppSelectTrigger>
			<AppSelectContent className="w-fit">
				<SelectGroup>
					{ACQUISITION_CHANNEL_FILTER_ITEMS.map((item) => (
						<SelectItem
							key={item.value}
							value={item.value}
							className="gap-2 text-sm"
						>
							{item.label}
						</SelectItem>
					))}
				</SelectGroup>
			</AppSelectContent>
		</Select>
	);
}
