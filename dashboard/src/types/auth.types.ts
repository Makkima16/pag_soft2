export type AuthCredentials = {
	email: string;
	password: string;
};

export type AuthResponse = {
	id: string;
	name: string;
	email: string;
	token: string;
};
