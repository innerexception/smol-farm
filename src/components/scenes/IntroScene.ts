import { Scene } from "phaser"
import { SceneNames } from "../../../enum"
import { onSetIntroScene } from "../../common/Thunks"

export default class IntroScene extends Scene {

    constructor(config){
        super(config)
        onSetIntroScene(this)
    }

    create = () =>
    {
        // TODO: intro / title screen. Until it exists, go straight to the homestead.
        // Phaser refuses to transition while this scene is still transitioning in from LoadingScene,
        // and only clears that flag after emitting 'transitioncomplete', so wait one more update.
        this.events.once('transitioncomplete', () => this.events.once('update', this.startGame))
    }

    startGame = () => {
        this.scene.transition({
            target: SceneNames.Main,
            duration: 0,
            sleep: true,
            remove: true,
            allowInput: false,
            moveAbove: true,
            data: null
        })
    }
}
