import { apiRequest } from '@/api/http'
import type {
    AppsOrderRequest,
    AppsOrderResponse,
    SaveAppsOrderRequest,
    SaveAppsOrderResponse,
} from './apps-contracts'

const BASE = '/api/v1/preferences/apps-order'

export const appsApi = {
    getOrder: (_request: AppsOrderRequest = {}) => apiRequest<AppsOrderResponse>(BASE),

    saveOrder: (request: SaveAppsOrderRequest) =>
        apiRequest<SaveAppsOrderResponse>(BASE, {
            method: 'PUT',
            body: request,
        }),
}
