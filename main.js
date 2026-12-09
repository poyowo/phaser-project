// Marco Sanico
// i don't remember the date i started this
// CIS223
// Main project file for final project

// import {player} from "player.js";
// once i figure out how importing works for both javascript and phaser i'll uncomment this and move everything
// update: enabling the import breaks the window display? will look into this later
// double update: no more importing bc of the scene functions, EVERYTHING GONNA BE IN HERE YAAAAAAY

var config = { // config for the game window (not a const because idk, maybe i wanna add gravity for a wind gimmick?)
    type: Phaser.AUTO,
    width: 600,
    height: 800,
    backgroundColor: 0xa362d1,
    physics: {
        default: "arcade",
        arcade: {
            debug: false,
            gravity: {x: 0, y: 0}
        }
    },
    scene: {
        preload,
        create,
        update,
    }
};

// global variables and establishments
let isShiftDown = false; //necessary for controlling slow movement, cannot be established in the function
let playerBullets = [];
let enemyBullets = [];
let bossHp = 25000; // 10k was original but def too short for easier attack patterns
let playerHp = 5;
let prevRandom = NaN;
let random = NaN;

var game = new Phaser.Game(config); // creates a new "game" object with the config listed in the config object

function preload(){ // loads all assets necessary for the game BEFORE it starts
    // originally i was gonna have custom assets lovingly made by my partner for this but we're both students & have finals & he don't got time for that so obama it is
    this.load.image("circle", "assets/black-circle.png");
    this.load.image("obama", "assets/obama.jpg");
    this.load.image("redcircle", "assets/Red-Circle-Transparent.png")
}

function create(){ // after loading the assets, they are actually used by this function
    // ui elements
    bossHealthBar = this.add.text(25, 25, "Boss Health: 10000");
    playerHealthBar = this.add.text(25, 775, "Player Health: 5 ");
    // timeTest = this.add.text(400, 25, "time: "); 
    // cirno and reimu i mean player and boss elements
    boss = this.physics.add.image(300, 200, "obama").setScale(0.1);
    player = this.physics.add.image(300, 700, "circle").setScale(.5);
    //player.body.setColliderWorldBounds(true);

    this.physics.world.setBounds(0,0, 600, 800);// idk if this actually did anything but just in case i'm not removing it

    cursors = this.input.keyboard.createCursorKeys();
    //i'm definitely using arrow keys instead of WASD as an homage to old shmup pc-94 games and not because i couldn't get it working

    gun = this.add.particles(0, 0, "circle", { // the shooty
        active: false,
        gravityY: -200,
        lifespan: 1000000,
        angle: 0,
        scaleX: 0.5,
        scaleY: 0.5,
        speedY: -200,
        follow: player,
        followOffset: {
             x: 0,
             y: -20,
         }  
        // i would like to have a STRONGLY worded conversation with the phaser logic that makes it so having ANY number but 0 in the instantiation code for the particle emitter should break the follow config
    });
    //////////////////////////////////////////////////////////////// big barrier (everything in it is boss stuff)
    // boss attack logic
    this.spellCycle = this.time.addEvent({
        delay: 15000, // 15 seconds
        callback: callSpellCard,
        callbackScope: this,
        loop: true,
    });
    // the classic bullet hell spinning out attack
    spiralAttack = this.add.particles(boss.x, boss.y, "redcircle",{
        active: true,
        particleTint: 0xff0004,
        speed: 100,
        lifespan: 10000,
        scale: 0.01,
        radial: true,
        //follow: boss,
        
    });
    spiralAttack.stop();

    // rain bullets a-la dragun but this time without safezones & less bullets overall
    rainZone = new Phaser.Geom.Rectangle(0, 1, 600, 1);
    rainAttack = this.add.particles(0, 0, "redcircle",{
        active: true,
        frequency: 25,
        particleTint: 0xff0004,
        gravityY: 50,
        lifespan: 10000,
        scale: 0.01,
        emitZone: {
            type: 'random',
            source: rainZone,
            stepRate: 10,
        }
    });
    rainAttack.stop();
    
    // cut a circle around the player & rain bullets from above the circle
    circleZone = new Phaser.Geom.Circle(0, 0, 200);
    circleAttack1 =  this.add.particles (player.x, player.y, "redcircle", {
        active:true,
        speed: 0,
        particleTint: 0xff0004,
        scale: {start: 0.05, end: 0},
        lifespan: 12000,
        stopAfter: 48,
        emitZone: {
            type: 'edge',
            source: circleZone,
            quantity: 48
        }
    });
    // this is the actual rain part of the circle attack
    circleAttack1.stop();
    circleAttack2 = this.add.particles(player.x, boss.y, "redcircle", {
        active:true,
        particleTint: 0xff0004,
        speed: 100,
        lifespan: 10000,
        gravityY: 85,
        scale: 0.01
    });
    circleAttack2.stop();

    // immediately activate a spellcard w/o the timer
    callSpellCard()
    /////////////////////////////////////////////////////////////////////////////////////
}
function update(time, delta){ // this function is ran periodically to update the game state
    // player update
    playerUpdate();

    // ui updates
    bossHealthBar.setText("Boss Health: " + bossHp);
    //timeTest.setText("time: " + time + ", " + delta + "\nIF YOU ARE SEEING THIS, \nSOMETHING IS BUGGED");
    playerHealthBar.setText("Player Health: " + playerHp);

    // collision for the player shooting the boss
    const gunToBossCollision = gun.overlap(boss.body);

    gunToBossCollision.forEach(gun => {
        gun.kill();
        bossHp -= 10;
    });

    // collision for the boss hitting the player
    const spiralAttackCollision = spiralAttack.overlap(player.body);
    const rainAttackCollision = rainAttack.overlap(player.body);
    const circleAttack1Collision = circleAttack1.overlap(player.body);
    const circleAttack2Collision = circleAttack2.overlap(player.body);


    // i know i can redo this code and make it much simpler / a function but i'm really not in the mood
    spiralAttackCollision.forEach(spiralAttack =>{
        spiralAttack.kill();
        playerHp -= 1;
        player.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(250, () =>
        player.clearTint());
    });

    rainAttackCollision.forEach(rainAttack =>{
        rainAttack.kill();
        playerHp -= 1;
        player.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(250, () =>
        player.clearTint());
    });

    circleAttack1Collision.forEach(circleAttack1 =>{
        circleAttack1.kill();
        playerHp -= 1;
        player.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(250, () =>
        player.clearTint());
    });

    circleAttack2Collision.forEach(circleAttack2 =>{
        circleAttack2.kill();
        playerHp -= 1;
        player.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(250, () =>
        player.clearTint());
    });

    //spellcard updates
    spiralAttack.angle += .1; // bullets in the spiral attack have a small clockwise shift


    if(playerHp <= 0){
        game.destroy(true); // its really funny just exploding the game when you die
        alert("you died");
    }
    if(bossHp <= 0){
        game.destroy(true); // and when you win too
        alert("you won!");
    }
}

function playerUpdate(){
    // NOTE: there's something very odd going on with how slowmove disables your ability to go up and down while shooting but i can't exactly figure out why, must be something with the ifs and if elses

    // slow move detection
    if(cursors.shift.isDown){
        isShiftDown = true;
    } else{
        isShiftDown = false;
    }

    // LEFT AND RIGHT //////////////////////////////////////////////
    if(cursors.left.isDown && !(cursors.right.isDown)){
        if(isShiftDown){
            player.setVelocityX(-80);
        }else{
            player.setVelocityX(-160);
        }
    }
    else if(cursors.right.isDown && !(cursors.left.isDown)){
        if(isShiftDown){
            player.setVelocityX(80);
        } else{
            player.setVelocityX(160);
        }
    } else{
        player.setVelocityX(0);
    }

    // UP AND DOWN //////////////////////////////////////////////
    if(cursors.up.isDown && !(cursors.down.isDown)){
        if(isShiftDown){
            player.setVelocityY(-80);
        } else{
            player.setVelocityY(-160);
        }
    }
    else if(cursors.down.isDown && !(cursors.up.isDown)){
        if(isShiftDown){
            player.setVelocityY(80);
        } else{
            player.setVelocityY(160);
        }
    } else{
        player.setVelocityY(0);
    }

    // VECTOR NORMALIZATION (this is doing a whole lot of not working so its commented out)
    // if(player.body.velocity.x != 0 && player.body.velocity.y != 0){
    //     cVectorSpeed = (Math.sqrt((player.body.velocity.x*player.body.velocity.x) + (player.body.velocity.y*player.body.velocity.y)));
    //     player.setVelocityX(cVectorSpeed);
    //     player.setVelocityY(cVectorSpeed);
    // }

    //player actions that ARENT moving

    // shooting
    if(cursors.space.isDown){
        gun.active = true;
        gun.start()
    } else{
        gun.stop()
    }

    // maybe do bomb here?

}

function callSpellCard(){ // calls a random spellcard every 15 seconds, each of which lasting 14 seconds respectively
    prevRandom = random;
    random = Math.floor(Math.random() * 3);
    while(prevRandom === random){
        random = Math.floor(Math.random() * 3);
    }
    //gravWellChance = Math.floor(Math.random() * 5); // absolutely demonic concept, if there's time do this do it
    if(random === 0){ // THE SPINNER
        spiralAttack.start(0, 14000);
    }
    if(random === 1){ // THE DROPPER
        rainAttack.start(0, 14000);
    }
    if(random === 2){ // THE CIRCLE
        circleAttack1.start(0, 14000);
        circleAttack2.start(0, 14000);
    }
}

