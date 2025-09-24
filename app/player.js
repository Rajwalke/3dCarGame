/// <reference path="../typings/node_modules/@types/jquery/index.d.ts" />
var RacingGame;
(function (RacingGame) {
    class Player {
    static get MAX_LIVES() { return 3; }
    // Auto speed config
    static get AUTO_ACCELERATION_AMOUNT() { return 0.3; } // Change as needed
    static get MAX_SPEED() { return 200; } // Change as needed
        constructor(pManager) {
            this.manager = pManager;
        }
        reset() {
            this.speed = 0;
            this.speedChanges = 0;
            this.score = 0;
            this.lives = Player.MAX_LIVES;
            // Reset life indicators to green hearts
            for (let i = 1; i <= Player.MAX_LIVES; i++) {
                $(`#life${i}`).text('💚');
            }
            if (this.refPlayerModel !== undefined) {
                this.refPlayerModel.position.x = 0;
                this.refPlayerModel.position.z = 0;
            }
            for (let i = 0; i < this.manager.level.dataMap.length; i++) {
                this.manager.level.dataMap[i].visible = true;
            }
        }
        switchLeftRightPlayer(pSwitchValue) {
            if (pSwitchValue < 0 && this.refPlayerModel.position.x >= 0) {
                this.refPlayerModel.position.x -= 5.5;
            }
            else if (pSwitchValue > 0 && this.refPlayerModel.position.x <= 0) {
                this.refPlayerModel.position.x += 5.5;
            }
        }
        move() {
            // Auto-acceleration when game is running
            if (this.manager.gameState === RacingGame.GameState.Running) {
                if (this.speed < Player.MAX_SPEED) {
                    this.speed += Player.AUTO_ACCELERATION_AMOUNT;
                }
            }
            // Still allow speedChanges for obstacles or other effects
            if (this.speedChanges !== 0) {
                this.speed += this.speedChanges;
                if (this.speed <= 0) {
                    this.speed = 0;
                    this.speedChanges = 0;
                }
            }
            this.refPlayerModel.position.z -= (this.speed * 0.01);
            this.manager.engine.cameraGroup.position.z = this.refPlayerModel.position.z;
            $("#speedData").html("" + Math.floor(this.speed));
            $("#scoreData").html("" + Math.floor(this.score));
            if (this.refPlayerModel.position.z < -1110 && this.manager.gameState === RacingGame.GameState.Running) {
                this.manager.gameState = RacingGame.GameState.Finish;
                this.speedChanges = -12;
            }
            //Collision Detection
            for (let i = 0; i < this.manager.level.dataMap.length; i++) {
                let tempObj = this.manager.level.dataMap[i];
                if (tempObj.position.x === this.refPlayerModel.position.x &&
                    tempObj.position.z > this.refPlayerModel.position.z &&
                    tempObj.position.z < (this.refPlayerModel.position.z + 10) &&
                    tempObj.visible) {
                    tempObj.visible = false;
                    if (tempObj.name === "Collectible") {
                        //DollarModel
                        this.score += 10;
                        this.manager.utils.soundCollect.play();
                    }
                    else {
                        //ObstacleModel (Barrier)
                        this.speed /= 2;
                        this.lives--;
                        // Change heart to red on hit
                        $(`#life${this.lives+1}`).text('❤️');
                        this.manager.utils.soundError.play();
                        if (this.lives <= 0) {
                            // Game over: open score modal and end game
                            this.manager.gameState = RacingGame.GameState.Finish;
                        }
                    }
                }
            }
        }
    }
    RacingGame.Player = Player;
})(RacingGame || (RacingGame = {}));
//# sourceMappingURL=player.js.map