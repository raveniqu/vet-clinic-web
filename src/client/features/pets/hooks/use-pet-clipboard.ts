import { useCallback } from "react";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function usePetClipboard() {
	const { copyValue, isCopied } = useClipboardCopy<string>();

	const copyPhone = useCallback(
		(petId: number, phone: string) => copyValue(`pet-phone:${petId}`, phone),
		[copyValue],
	);

	const isPhoneCopied = useCallback(
		(petId: number) => isCopied(`pet-phone:${petId}`),
		[isCopied],
	);

	return {
		copyPhone,
		isPhoneCopied,
	};
}
