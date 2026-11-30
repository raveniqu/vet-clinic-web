import { Search } from "lucide-react";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";

export function PetSearchInput() {
	return (
		<AppInputGroup>
			<AppInputGroupInput placeholder="ชื่อสัตว์เลี้ยงหรือรหัส" />
			<InputGroupAddon>
				<Search />
			</InputGroupAddon>
		</AppInputGroup>
	);
}
