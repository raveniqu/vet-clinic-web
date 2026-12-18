import { z } from "zod";

export const authRouteSearchSchema = z.object({
	redirect: z.string().optional(),
});

export type AuthRouteSearch = z.infer<typeof authRouteSearchSchema>;

export function resolvePostSignInPath(redirect?: string): string {
	if (!redirect) {
		return "/";
	}

	const trimmed = redirect.trim();
	if (
		!trimmed.startsWith("/") ||
		trimmed.startsWith("//") ||
		trimmed.startsWith("/\\")
	) {
		return "/";
	}

	const pathname = trimmed.split(/[?#]/)[0] ?? "";
	if (pathname === "/sign-in" || pathname.startsWith("/sign-in/")) {
		return "/";
	}

	return trimmed;
}
