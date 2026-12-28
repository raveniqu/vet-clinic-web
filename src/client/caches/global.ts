import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import {
	getUserFriendlyErrorMessage,
	parseRpcError,
} from "#/client/shared/helpers/rpc-error";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import { authKeys } from "./auth/keys";

declare module "@tanstack/react-query" {
	interface Register {
		mutationMeta: {
			successToast?: string | ((data: unknown, variables: unknown) => string);
			errorToast?:
				| string
				| ((error: Error) => string | false | undefined)
				| false;
		};
	}
}

export function createQueryClient() {
	let queryClient: QueryClient;

	const clearSessionCacheIfUnauthorized = (error: Error) => {
		if (parseRpcError(error)?.code !== "UNAUTHORIZED") {
			return;
		}
		queryClient.setQueryData<AuthenticatedStaffDto | null>(
			authKeys.currentStaff(),
			null,
		);
	};

	queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 30_000,
			},
		},
		queryCache: new QueryCache({
			onError: (error) => {
				clearSessionCacheIfUnauthorized(error);
			},
		}),
		mutationCache: new MutationCache({
			onSuccess: (data, variables, _context, mutation) => {
				const meta = mutation.meta;
				if (!meta?.successToast) return;

				const message =
					typeof meta.successToast === "function"
						? meta.successToast(data, variables)
						: meta.successToast;

				toast.add({
					description: message,
					type: "success",
				});
			},
			onError: (error, _variables, _context, mutation) => {
				clearSessionCacheIfUnauthorized(error);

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

	return queryClient;
}
