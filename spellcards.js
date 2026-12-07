// list of spellcards and their logic

spiralAttack = this.add.particles(boss.x, boss.y, "circle",{
    //methodology from tween emitter speed phaser 4 demonstration
    speed: 20,
    lifespan: 1000,
    scale: 0.4
});
    this.tweens.add({
        targets: spiralAttack
    })