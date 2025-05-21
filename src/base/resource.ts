export class GameResource {
    images: any;
    audios: any;

    static new(...args: ConstructorParameters<typeof GameResource>): GameResource {
        return new this(...args)
    }

    constructor(images: any, audios: any) {
        this.images = images;
        this.audios = audios;
    }

    resourceLoad(callback: Function): void {
        const g = this
        const loadImages: any[] = []
        const loadAudios: any[] = []

        const nameImages: string[] = Object.keys(this.images)
        const nameAudios: string[] = Object.keys(this.audios)

        // 图像和音频同时加载完成才可以 callback

        for (let i: number = 0; i < nameImages.length; i++) {
            const name: string = nameImages[i]
            const path = this.images[name]
            let image: HTMLImageElement = new Image()
            image.src = path
            image.onload = function(): void {
                g.images[name] = image
                loadImages.push(1)
                if (loadImages.length === nameImages.length && loadAudios.length === nameAudios.length) {
                    callback()
                }
            }
        }

        for (let i: number = 0; i < nameAudios.length; i++) {
            const name: string = nameAudios[i]
            const path = this.audios[name]
            let audio: HTMLAudioElement = new Audio(path)
            audio.onloadedmetadata = function(): void {
                g.audios[name] = audio
                loadAudios.push(1)
                if (loadImages.length === nameImages.length && loadAudios.length === nameAudios.length) {
                    callback()
                }
            }
        }
    }
}