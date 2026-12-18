import "@tanstack/react-start/server-only";
import { GetCurrentStaffUseCase } from "#/server/application/auth/get-current-staff.use-case";
import { SignInUseCase } from "#/server/application/auth/sign-in.use-case";
import { SignOutUseCase } from "#/server/application/auth/sign-out.use-case";
import { authRepository } from "./repositories";

export const signInUseCase = new SignInUseCase(authRepository);
export const signOutUseCase = new SignOutUseCase(authRepository);
export const getCurrentStaffUseCase = new GetCurrentStaffUseCase(
	authRepository,
);
