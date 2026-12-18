import type { IAuthRepository } from "#/server/domain/auth/interfaces/auth.interface";
import type { CurrentStaffResponse } from "#/shared/schemas/auth/auth-responses.schema";
import { AuthMapper } from "../mappers/auth.mapper";

export class GetCurrentStaffUseCase {
	constructor(private readonly authRepository: IAuthRepository) {}

	async execute(): Promise<CurrentStaffResponse> {
		const staff = await this.authRepository.getCurrentStaff();
		return staff ? AuthMapper.toDto(staff) : null;
	}
}
