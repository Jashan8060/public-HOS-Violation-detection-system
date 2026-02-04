export interface User {
    id: string;
    email: string;
    full_name: string;
    role: 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'DISPATCHER' | 'DRIVER';
    tenant_id: string | null;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
    user: User;
}

// Mock data
const MOCK_USER: User = {
    id: 'user_123',
    email: 'admin@example.com',
    full_name: 'Demo Admin',
    role: 'SUPER_ADMIN',
    tenant_id: null
};

export const AuthService = {
    async login(email: string, password: string): Promise<LoginResponse> {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        if (email === 'fail@test.com') {
            throw new Error('Invalid credentials');
        }

        return {
            access_token: 'mock_token_xyz123',
            token_type: 'bearer',
            user: MOCK_USER
        };
    },

    async registerTenant(data: any): Promise<any> {
        await new Promise(resolve => setTimeout(resolve, 800));
        return { message: 'Tenant registered successfully (Mock)' };
    }
};
