// PWA TypeScript type definitions

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[]
    readonly userChoice: Promise<{
        outcome: 'accepted' | 'dismissed'
        platform: string
    }>
    prompt(): Promise<void>
}

interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
}

interface Navigator {
    standalone?: boolean
}

// Service Worker types
interface ServiceWorkerRegistration {
    readonly installing: ServiceWorker | null
    readonly waiting: ServiceWorker | null
    readonly active: ServiceWorker | null
    readonly scope: string
    readonly updateViaCache: ServiceWorkerUpdateViaCache

    update(): Promise<void>
    unregister(): Promise<boolean>
}

type ServiceWorkerUpdateViaCache = 'all' | 'imports' | 'none'
