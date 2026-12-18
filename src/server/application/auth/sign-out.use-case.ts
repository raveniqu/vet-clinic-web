import type { IAuthRepository } from "#/server/domain/auth/interfaces/auth.interface";

export class SignOutUseCase {
	constructor(private readonly authRepository: IAuthRepository) {}

	async execute(): Promise<void> {
		await this.authRepository.signOut();
	}
}
