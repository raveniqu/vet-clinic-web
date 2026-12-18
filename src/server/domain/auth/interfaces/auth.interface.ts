import type { AuthenticatedStaff } from "../entities/authenticated-staff.entity";
import type { LoginCredentials } from "../value-objects/login-credentials.vo";

export interface IAuthRepository {
	signIn(credentials: LoginCredentials): Promise<AuthenticatedStaff>;
	signOut(): Promise<void>;
	getCurrentStaff(): Promise<AuthenticatedStaff | null>;
}
