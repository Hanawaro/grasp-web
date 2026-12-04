export type AppsOrderRequest = Record<string, never>

export type AppsOrderResponse = string[]

export interface SaveAppsOrderRequest {
    order: string[]
}

export type SaveAppsOrderResponse = Record<string, never>
