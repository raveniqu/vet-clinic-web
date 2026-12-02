import { MutationCache, QueryClient } from "@tanstack/react-query";
import { getUserFriendlyErrorMessage } from "#/client/shared/helpers/rpc-error";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

declare module "@tanstack/react-query" {
	interface Register {
		mutationMeta: {
			successToast?: string | ((data: unknown) => string);
			errorToast?:
				| string
				| ((error: Error) => string | false | undefined)
				| false;
		};
	}
}

export function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 30_000,
			},
		},
		mutationCache: new MutationCache({
			onSuccess: (data, _variables, _context, mutation) => {
				const meta = mutation.meta;
				if (!meta?.successToast) return;

				const message =
					typeof meta.successToast === "function"
						? meta.successToast(data)
						: meta.successToast;

				toast.add({
					description: message,
					type: "success",
				});
			},
			onError: (error, _variables, _context, mutation) => {
				const meta = mutation.meta;
				if (meta?.errorToast === false) return;

				const resolvedToast =
					typeof meta?.errorToast === "function"
						? meta.errorToast(error)
						: meta?.errorToast;
				if (resolvedToast === false) return;

				const message = resolvedToast ?? getUserFriendlyErrorMessage(error);

				toast.add({
					description: message,
					type: "error",
				});
			},
		}),
	});
}
