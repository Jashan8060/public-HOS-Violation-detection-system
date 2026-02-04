export interface Tenant {
    is_active: any;
    id: string;
    name: string;
    provider_type: string;
    api_key?: string;
    settings: Record<string, any>;
    created_at: string;
    driver_count: number;
}

export interface NewTenantRequest {
    name: string;
    provider_type: string;
    api_key?: string;
    settings?: Record<string, any>;
}

export interface Driver {
    id: string;
    external_id: string;
    name: string;
    active: boolean;
}

const MOCK_TENANTS: Tenant[] = [
    {
        id: 'tenant_1',
        name: 'Acme Logistics',
        provider_type: 'Samsara',
        is_active: true,
        settings: {},
        created_at: new Date().toISOString(),
        driver_count: 15
    },
    {
        id: 'tenant_2',
        name: 'FastFreight Inc',
        provider_type: 'Geotab',
        is_active: true,
        settings: {},
        created_at: new Date().toISOString(),
        driver_count: 8
    }
];

export const TenantService = {
    async list(): Promise<Tenant[]> {
        await new Promise(resolve => setTimeout(resolve, 500));
        return MOCK_TENANTS;
    },

    async create(data: NewTenantRequest): Promise<Tenant> {
        await new Promise(resolve => setTimeout(resolve, 800));
        return {
            ...data,
            id: `tenant_${Date.now()}`,
            is_active: true,
            settings: data.settings || {},
            created_at: new Date().toISOString(),
            driver_count: 0
        };
    },

    async get(id: string): Promise<Tenant> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return MOCK_TENANTS.find(t => t.id === id) || MOCK_TENANTS[0];
    },

    async update(id: string, data: Partial<NewTenantRequest>): Promise<Tenant> {
        await new Promise(resolve => setTimeout(resolve, 500));
        return {
            ...MOCK_TENANTS[0],
            ...data,
            id
        };
    },

    async listDrivers(id: string): Promise<Driver[]> {
        await new Promise(resolve => setTimeout(resolve, 600));
        return [
            { id: 'd1', external_id: 'ext_1', name: 'John Doe', active: true },
            { id: 'd2', external_id: 'ext_2', name: 'Jane Smith', active: false }
        ];
    }
};
