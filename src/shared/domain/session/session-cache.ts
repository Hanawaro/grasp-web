export function purgeApiCache(): void {
    if (typeof navigator === 'undefined') return
    navigator.serviceWorker?.controller?.postMessage({ type: 'clear-api-cache' })
}
