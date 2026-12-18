import { createServerFn } from "@tanstack/react-start";
import { signOutUseCase } from "#/server/composition/auth.container";
import { publicApiContextMiddleware } from "../middlewares/api-context.middleware";

export const signOutFn = createServerFn({ method: "POST" })
	.middleware([publicApiContextMiddleware])
	.handler(async (): Promise<void> => {
		await signOutUseCase.execute();
	});
