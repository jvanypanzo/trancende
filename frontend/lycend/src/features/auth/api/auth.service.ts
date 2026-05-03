import { graphqlRequest } from '@shared/services/graphql';
import {
	LoginResponse,
	SignupResponse,
	OAuth42UrlResponse,
	OAuth42CallbackResponse,
} from '@entities/user/api/auth.service';

export async function loginLocal(
	email: string,
	password: string,
): Promise<LoginResponse> {
	return graphqlRequest<LoginResponse>(
		`
		mutation Login($loginDto: LoginDto!) {
			login(loginDto: $loginDto) {
				access_token
				user_id
				email
				username
				auth_provider
			}
		}
		`,
		{
			loginDto: { email, password },
		},
	);
}

export async function signupLocal(
	email: string,
	username: string,
	password: string,
	display_name?: string,
): Promise<SignupResponse> {
	return graphqlRequest<SignupResponse>(
		`
		mutation Signup($signupDto: SignupDto!) {
			signup(signupDto: $signupDto) {
				access_token
				user_id
				email
				username
				auth_provider
			}
		}
		`,
		{
			signupDto: {
				email,
				username,
				password,
				display_name: display_name || username,
			},
		},
	);
}

export async function getOAuth42AuthUrl(): Promise<OAuth42UrlResponse> {
	return graphqlRequest<OAuth42UrlResponse>(`
		query {
			oauth42AuthorizationUrl
		}
	`);
}

export async function oauth42Callback(code: string): Promise<OAuth42CallbackResponse> {
	return graphqlRequest<OAuth42CallbackResponse>(
		`
		mutation OAuth42Callback($callbackDto: OAuth42CallbackDto!) {
			oauth42Callback(callbackDto: $callbackDto) {
				access_token
				user_id
				email
				username
				auth_provider
			}
		}
		`,
		{
			callbackDto: { code },
		},
	);
}
