// Tipos de resposta de autenticação
export interface LoginResponse {
	login: {
		access_token: string;
		user_id: string;
		email: string;
		username: string;
		auth_provider: 'local' | '42';
	};
}

export interface SignupResponse {
	signup: {
		access_token: string;
		user_id: string;
		email: string;
		username: string;
		auth_provider: 'local' | '42';
	};
}

export interface OAuth42UrlResponse {
	oauth42AuthorizationUrl: string;
}

export interface OAuth42CallbackResponse {
	oauth42Callback: {
		access_token: string;
		user_id: string;
		email: string;
		username: string;
		auth_provider: '42';
	};
}
