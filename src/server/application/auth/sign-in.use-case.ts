import type { IAuthRepository } from "#/server/domain/auth/interfaces/auth.interface";
import type { SignInCredentialsInput } from "#/shared/schemas/auth/auth-inputs.schema";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import { AuthMapper } from "../mappers/auth.mapper";

export interface SignInUseCaseInput {
	readonly payload: SignInCredentialsInput;
}

export class SignInUseCase {
	constructor(private readonly authRepository: IAuthRepository) {}

	async execute(input: SignInUseCaseInput): Promise<AuthenticatedStaffDto> {
		const credentials = AuthMapper.toCredentials(input.payload);
		const staff = await this.authRepository.signIn(credentials);
		return AuthMapper.toDto(staff);
	}
}
