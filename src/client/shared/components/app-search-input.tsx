import { Search, X } from "lucide-react";
import type { ChangeEvent, RefObject } from "react";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";

export interface AppSearchInputProps {
	readonly inputRef: RefObject<HTMLInputElement | null>;
	readonly value: string;
	readonly placeholder: string;
	readonly ariaLabel: string;
	readonly hasSearchTerm: boolean;
	readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
	readonly onClear: () => void;
	readonly clearAriaLabel?: string;
}

export function AppSearchInput({
	inputRef,
	value,
	placeholder,
	ariaLabel,
	hasSearchTerm,
	onChange,
	onClear,
	clearAriaLabel = "ล้างคำค้นหา",
}: AppSearchInputProps) {
	return (
		<AppInputGroup className="w-full">
			<AppInputGroupInput
				ref={inputRef}
				value={value}
				onChange={onChange}
				placeholder={placeholder}
				aria-label={ariaLabel}
			/>
			<InputGroupAddon>
				<Search className="size-4 text-muted-foreground" aria-hidden="true" />
			</InputGroupAddon>
			{hasSearchTerm ? (
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						type="button"
						size="icon-sm"
						variant="ghost"
						aria-label={clearAriaLabel}
						onClick={onClear}
					>
						<X aria-hidden="true" />
					</InputGroupButton>
				</InputGroupAddon>
			) : null}
		</AppInputGroup>
	);
}
