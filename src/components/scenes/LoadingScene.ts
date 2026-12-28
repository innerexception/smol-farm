import { Scene } from "phaser"
import { SceneNames } from "../../../enum"
import { resources } from "../../assets/Assets"

export default class LoadingScene extends Scene {

    preload = () =>
    {
        resources.forEach(asset=>{
            (this.load[asset.type] as any)(asset.key, asset.resource, asset.data)
        })
    }

    create = () =>
    {
        this.scene.transition({
            target: SceneNames.Intro,
            duration: 0,
            sleep: true,
            remove: true,
            allowInput: false,
            moveAbove: true,
            data: null
        })
    }
}
