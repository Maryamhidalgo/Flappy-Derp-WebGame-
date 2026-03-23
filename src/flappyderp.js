
//Posibles estados de juego
var FlappyDerpGameState = {
    menu: 0,
    playing: 1,
    gameover: 2
}

//Time variables
var TotalGamesTimes =0.0;//tiempo de todas las partidas
var myGameTime=0.0;//tiempo de mi partida
var AcumTime = 0.0;//tiempo que se ha ido acumulando esta partida

//State Variables
var Jumps =0;

class FloppyDerp extends Game {
    constructor() {
        super(); //el contructor de la clase hija llama al de la clase padre
        
        this.mainMenu = null;
        this.GameOverMenu = null;
        this.showDebug = true;
        this.pollenSystem = new PollenEmitter();
        //Rutas y cmpo imagenes para cargar assets del juego
        this.graphicAssets = 
        {
            background: {
                path: "./assets/flappybirdbg.png",
                img: null
            },
            player: {
                path: "./assets/beespritesheet.png",
                img: null
            },
           
            tube1: {
                path: "./assets/tube1.png", // top sprite of the tube
                img: null
            },
            tube2: {
                path: "./assets/tube2.png", // bottom sprite of the tube
                img: null
            },
            tube3: {
                path: "./assets/tube3.png", // middle sprite of the tube
                img: null
            },

            //NEW
            dragonfly: {
                path: "./assets/dragonfly.png", // sprite for the enemies
                img: null
            }
        };
        //Ruta y campo audio dnd se carga
        this.audioAssets = {

               GameAudio: {
                path: "./assets/game_music.m4a",
                audio: null
            },
           
           MenuStartAudio: {
                path: "./assets/StartMenuAudio.m4a",
                audio: null
            },
            jump: {
                path: "./assets/jump.m4a",
                audio: null
            },
            dead: {
                path: "./assets/dead.m4a",
                audio: null
            }
        };

        this.audioJump; // jump audio
        this.audioDead; // death audio
        this.audioGame;
        this.audioMenuStart;


        //SCORE VARIABLES
        this.actualScore = 0;
        this.maxScore = 0;
        this.newRecord = false; // flag that indicates the record was reached the last game

        //GAME VARIABLES
        this.gravityValue = 9.8;   // base value for gravity
        this.gravityAc = 1.8;       // aceleration for the gravity
        this.scrollVelocity = 250.0;  // horizontal scroll speed
        this.initialPlayerPosition = Vector2.Zero(); // Initial player position
        this.timeSinceLastJump = 0; // elapsed time since the last jump
        this.jumpsCount = 0;

        //PIPE LOGIC VARIABLES
        this.tubeGap = 100;     // pixeles del hueco entre tubos
        this.tubeGapYMin = 100; // posición inferior mínima del hueco entre tubos (para q no quede arriba del todo de la pantalla / minimo dsd arriba)
        this.tubeGapYMax = this.screenHeight - this.tubeGapYMin; // posición superior máxima del hueco (para q no quede muy x debajo en la pantalla/ minimo dsd abajo)
        this.tubeGapDif = this.tubeGapYMax - this.tubeGapYMin; // margen en el que puede situarse el próximo hueco (hueco de pantalla entre el q se puede pintar)

        //TIME PIPE GENERATING VALUES
        this.tubeSpawnMin = 0.75; // min time (in seconds) to spawn a new pair of tubes
        this.tubeSpawnMax = 1.25; // max time (in seconds) to spawn a new pair of tubes
        this.tubeSpawnDif = this.tubeSpawnMax - this.tubeSpawnMin;
        this.nextTubeSpawn = 0.0; // next time a new pair of tubes will spawn

        //NEW ENEMY GENERATING VALUES
        this.enemySpawnTimer = 0; // temporizador
        this.enemySpawnInterval = 3.0; // tiempo entre spawns en segundos

       

        //background image
        this.BackgroundSprite = null; //crear un objeto para almacenar la imagen del fondo
      
        
        //Primer estado es el menu      
        this.gameState = FlappyDerpGameState.menu;
       

        // game objects
        this.player = null;
        this.tubes = [];
        //NEW
         this.enemies = []; // lista de enemigos activos
       
        this.scoreLabel = null;
        this.newRecordLabel = null;
    }

    Start() {
        super.Start(); //llama al metodo base start

       

        //Dimensiones de pantalla
        this.screenWidth = 320;
        this.screenHeight = 480;
        

        //Menu variables
        this.mainMenu = new MainMenu(this, canvas);
        this.mainMenu.Start();
        this.gameState = FlappyDerpGameState.menu;

        this.GameOverMenu = new GameOverMenu(this, canvas);
        this.GameOverMenu.Start();

        //Crea sprite de fondo
        this.BackgroundSprite = new SpriteObject(new Vector2(this.screenHalfWidth, this.screenHalfHeight), 0, 1, this.graphicAssets.background.img);
        
        // x = 36 y= mitad pantalla
        this.initialPlayerPosition.Set(36, this.screenHalfHeight);
        //Crea una instancia de la CLASE jugador (vector 2 y un sprite/imagen)
        this.player = new FlappyDerpPlayer(this.initialPlayerPosition, this.graphicAssets.player.img);
        
       //Array de la Clase heredada de Game con todos los objetos de juego (añade el jugador)
        this.gameObjects.push(this.player);

        // reset game state variables
        this.actualScore = 0;
        this.timeSinceLastJump = 0;
        this.jumpsCount = 0;
        this.nextTubeSpawn = 0.0;
       
        //Array para guardar los tubos
        // NEW acabas de comentar esto : this.

        this.scoreLabel = new TextLabel("Score: " + this.actualScore, new Vector2(this.screenWidth - 8, 6), "18px Plus Jakarta Sans, sans-serif", "white", "right", "top", false);
        this.newRecordLabel = new TextLabel("New Record!!! " + this.actualScore, new Vector2(this.screenHalfWidth, this.screenHalfHeight), "24px Arial", "white", "center", "bottom", false);
        
           if (this.audioActive) {
        audioPlayer.PlayLoop("MenuStartAudio", 0, 1); // pan, volumen
    }
   
    }

    Update(deltaTime) {
        //super.Update(deltaTime);

        //IN Game Time
       AcumTime += deltaTime;// Se acumula el tiempo desde que arrancó la página
       myGameTime = AcumTime - TotalGamesTimes;
       
       
        switch(this.gameState) 
        {
            case FlappyDerpGameState.menu: // menu
                
                break;
                
            case FlappyDerpGameState.playing: // game
                this.nextTubeSpawn -= deltaTime;//resto tiempo en milisegundos dsd ultimo frame

                if (this.nextTubeSpawn <= 0) {
                    // calculate the Y spawn point
                    let randomGap = Math.random() * this.tubeGapDif; //genera un desplazamiento aleatorio entre el rango en el q se puede situar el hueco
                    let gapY = this.tubeGapYMin + randomGap;//al minimo de altura x arriba le sumo el desplazamiento (obtengo el centro del hueco)
                    let tube1Y = gapY + this.tubeGap / 2; //tube1Y: posición del tubo de abajo (tube1.png). Lo colocas justo debajo del hueco. Centro + mitad
                    let tube2Y = gapY - this.tubeGap / 2 - this.graphicAssets.tube2.img.height;//posicion del final del tubo de arriba es centro - mitad hacia arriba - lo q mide el sprite (tener en cuenta q empieza a dibujar de arriba a abajo)
                    
                    // spawn a new tube- create a new tube y guardarlo en el array
                    const newTube = new FloppyDerpTube(new Vector2(this.screenWidth, gapY), this.tubeGap, tube1Y, tube2Y, this.graphicAssets.tube1.img, this.graphicAssets.tube2.img, this.graphicAssets.tube3.img);
                    this.tubes.push(newTube);
                    
                    // calculate the new nextTubeSpawn value
                    let randomSpawn = Math.random() * this.tubeSpawnDif;
                    this.nextTubeSpawn = this.tubeSpawnMin + randomSpawn;
                }
  

                //NEW ENEMY SPAWN LOGIC
                this.enemySpawnTimer -= deltaTime; //empieza en 0 y le voy restando tiempo
                if (this.enemySpawnTimer <= 0) //si llega a cero espaunea un nuevo enemigo
                {
                    let enemyY = Math.random() * (this.screenHeight - 32);
                    let newEnemy = new Enemy(new Vector2(this.screenWidth, enemyY), this.graphicAssets.dragonfly.img, this.player);
                    this.enemies.push(newEnemy);
                    this.enemySpawnTimer = this.enemySpawnInterval;
                }//FINAL NEW SECTION
                
                // player update
                this.player.Update(deltaTime);
                
                // tubes update Recorre todos los tubos de array
                for (let i = 0; i < this.tubes.length; i++)
                    this.tubes[i].Update(deltaTime);//llama a su update
                
                if (this.tubes.length > 0) //si hay tubos
                {
                    const tubeWidth = this.tubes[0].img1.width;//obtiene el ancho del tubo
                    // check if the player is colliding with the older tube
                    if ( (this.player.position.x + this.player.colliderW >= this.tubes[0].position.x) &&
                        (this.player.position.x <= this.tubes[0].position.x + tubeWidth) &&
                        !((this.player.position.y + 8 > this.tubes[0].t2Y + tubeWidth) &&
                        (this.player.position.y + this.player.colliderH < this.tubes[0].t1Y)) ) //verifica si la y del jugador es mayor q el tubo de abajo y menor q el tubo de arriba
                   {

                        if (this.player.state != 2) //si eljugador aun no ha muerto muerto
                            this.PlayerDead();
                    }
                    // check if the older tube is outside the screen
                    if (this.tubes[0].position.x <= -tubeWidth) {
                        if (this.player.state != 2) //if the player is not dead
                        {

                            this.actualScore++;
                            this.scoreLabel.text = "Score: " + this.actualScore;

                            this.tubes.shift();//elimina el primer elemento del array
                        }
                    }
                }

               // ACTUALIZACIÓN DE PARTÍCULAS (Añádelo aquí)
                this.pollenSystem.Update(deltaTime);

                //NEW  UPDATE & REMOVE DEAD / OFFSCREEN ENEMIES
                
                this.enemies.forEach(enemy => enemy.Update(deltaTime));

               for (let i =0; i < this.enemies.length ; i++) 
                {
                    const collision = CheckCollisionTwoCircles(this.player.position, this.player.boundingRadious2, this.enemies[i].position, this.enemies[i].boundingRadious2);
                     if(collision && this.player.state != 2){
                        this.PlayerDead();
                     }

                        // check if the first spawned enemy  is outside the screen
                    if (this.enemies[i].position.x <= 0) 
                    {
                        if (this.player.state != 2) //if the player is not dead
                        {
                            this.enemies.splice(i,1);//elimina el primer elemento del array
                        }
                    }
                            
                   
                   
                } //FINAL NEW SECTION

                break;
            
            case FlappyDerpGameState.gamerover: // gameover menu
               
                break;
        }

       
    }

    Draw(ctx) {
        // background
        
        //DrawFillRectangle(ctx, 0, 0, canvas.width, canvas.height, "black");
        //Llama a la funcion dibujar fondo y le pasa el contexto de dibujo
        this.DrawBg(ctx);
        // this.background.Draw(ctx);


        //Dibuja cosas diferentes segun el estado de juego
        switch(this.gameState) 
        {
            case FlappyDerpGameState.menu: // menú
             
                break;
            
            case FlappyDerpGameState.playing: // juego
                // New Enemies
                 
                    for(let i =0; i< this.enemies.length; i++)
                    {
                        this.enemies[i].Draw(ctx);
                    }
                
                //END NEW SECTION
                
              
                // tubes
                for (let i = 0; i < this.tubes.length; i++)
                    this.tubes[i].Draw(ctx); //llama a la función dibujar

                this.pollenSystem.Draw(ctx);
                //player
                this.player.Draw(ctx);
                
                // score
                this.scoreLabel.Draw(ctx);//text label

                // 
                ctx.fillStyle = "rgba(119, 114, 106, 0.79)";
                ctx.fillRect(2, 2, 132, 54);

                ctx.fillStyle = "white";
                ctx.textAlign = "start";
                ctx.textBaseline = "bottom"
                ctx.font = "14px Plus Jakarta Sans, sans-serif";
                ctx.fillText("Time (ms): " + myGameTime.toFixed(2), 6, 32);
                ctx.fillText("Total Jumps: " + Jumps, 6, 48);
                
                break;
            
            case FlappyDerpGameState.gameover: // menú GameOver
               
                break;
        }

         
            
    }

    DrawBg(ctx) {
        this.BackgroundSprite.Draw(ctx); //llama al metodo draw del sprite
    } 

    PlayerDead() {
        audioPlayer.StopAudio("GameAudio"); 
        if (this.audioActive) //si el sonido esta activado
            audioPlayer.PlayAudio("dead");//se reproduce este audio
        
        this.player.Die();//se ejecuta la funcion die del jugador
    }

    Reset() {
        this.actualScore = 0;
        this.scoreLabel.text = "Score: 0";
        this.player.Reset();
        this.tubes = [];//vacia el array de tubos
        TotalGamesTimes += myGameTime;// Guardamos el tiempo acumulado de esa partida
       // myGameTime = 0.0;   
        setTimeout(() => {
        myGameTime = 0.0;
        }, 300); // 3000 ms = 3 seconds
        

    }

    GameOver() {
        if (this.actualScore > this.maxScore) {
            this.maxScore = this.actualScore;
            this.newRecord = true;
            this.newRecordLabel.text = "New Record!!! " + this.actualScore;
        }
        else
            this.newRecord = false;

        this.gameState = FlappyDerpGameState.gameover;
        this.GameOverMenu.ShowMenu();
        this.GameOverMenu.SetGameScore(this.maxScore);
    }

    OnMenuStartButton() {
        this.Reset();
            setTimeout(() => {
             if (this.audioActive) {
             audioPlayer.PlayLoop("GameAudio");
              }
         }, 500);
        audioPlayer.StopAudio("MenuStartAudio");
        this.gameState = FlappyDerpGameState.playing;
    }

    OnMenuReStartButton() {
        this.gameState = FlappyDerpGameState.menu;
        this.GameOverMenu.HideMenu();
        this.mainMenu.ShowMenu();
        setTimeout(() => {
              if (this.audioActive) {
        audioPlayer.PlayLoop("MenuStartAudio");
              }
         }, 500);
        
       }
    }


class FlappyDerpPlayer extends SSAnimationObjectBasic //hereda de SSAnimationObject
{
    constructor(position, img) 
    {
        super(position,  0, 1, img, 41, 32, [5, 5], 1/8);//llama al constructor de la clase padre. position: posición inicial. 0, 1: primer y último frame de animación.img: la imagen del jugador (sprite sheet). 24, 24: ancho y alto del sprite. [10, 10]: punto de pivote (centro de rotación). 0.01: duración por frame de animación.
        

        this.initialPosition = Vector2.Copy(position);//guarda una copia de la posicion inicial

        this.jumpVelocityPower = 10.0;
        this.jumpVelocity = 10.0;
        this.jumpPunch = 2.8 * game.gravityValue * game.gravityAc; // jump force (fuerza de salto es 2.8 * gravedad * aceleracion)
        this.colliderW = 10;//default value 16
        this.colliderH = 10;
        this.fallVelocity = 0.0; // fall speed
        this.boundingRadious = 8;
        this.boundingRadious2 = this.boundingRadious * this.boundingRadious;

        this.state = 0; // 0=falling, 1=jumping, 2=dying
    }

    Start() 
    {
        super.Start(); //llama al metodo start de la clase base
        this.state = 0; //estado de caida
        this.position.Set(this.initialPosition.x, this.initialPosition.y);
    }

    Update(deltaTime) 
    {
        super.Update(deltaTime);//Llama al metodo update de la clase base ejecuta el update de objeto con animacion y cambia de frame

        if (this.state != 2 && (Input.IsMouseDown() || Input.IsKeyDown(KEY_SPACE))) //verifica que el jugador no esta muerto y q se pulsa espacio o raton
        {
            // jump!
            this.Jump();//ejecuta saltar
        }

        switch (this.state) 
        {
            case 0: // falling
                this.fallVelocity += game.gravityValue * game.gravityAc * deltaTime; //gravedad * aceleracion * tiempo de juego
                this.position.y += this.fallVelocity;
            
                if (this.position.y >= game.screenHeight) //si el jugador cae x el borde inferior se reinicia
                    this.Reset();
                    
                break;
            
            case 1: // jumping 
                this.jumpVelocity -= this.jumpPunch * deltaTime; //la velocidad de salto disminuye con el tiempo
                this.position.y -= this.jumpVelocity;
                
                if (this.position.y <= 0) //si el jugador supera el borde superior de la pantalla se reinicia
                    this.Reset();
                    
                if (this.jumpVelocity <= 0.0) //si la velocidad de salto llega a 0
                {
                    this.jumpVelocity = 10.0;//la velocidad de salto se resetea a 10
                    this.fallVelocity = 0.0;//la velocidad de caida a 0

                    this.state = 0; // falling state
                }
            
                break;
                
            case 2: // dying
                this.fallVelocity += game.gravityValue * game.gravityAc * deltaTime * 0.25; //si esta mueriendo la gravedad afecta mas al jugador
                this.position.y += this.fallVelocity;
            
                if (this.position.y >= game.screenHeight) //si ha caido x abajo
                    game.GameOver();// estado gameover
                    
                break;
        }
    }

    Draw(ctx) 
    {
        super.Draw(ctx); //llama al metodo de la clase base dibujar
    }
    
    Reset() {
        this.position.Set(this.initialPosition.x, this.initialPosition.y);
        this.fallVelocity = 0.0;
        this.jumpVelocity = this.jumpVelocityPower;//velocidad de salto a su valor maximo
        this.state = 0;
        //this.jumpAcum = 0;//NEW
        Jumps =0;
        this.PlayAnimationLoop(0);//empieza a reproducir una animacion en bucle la 0
     
    }

    Jump() 
    {
        this.jumpVelocity = this.jumpVelocityPower;
        this.state = 1;
        //this.jumpAcum += 1;//NEW
        Jumps+= 1;//NEW
        // INVOCA EL EFECTO AQUÍ:
    game.pollenSystem.Emit(new Vector2(this.position.x, this.position.y));
        if (game.audioActive) {   
            audioPlayer.PlayFromTheStart("jump");
        }
    }

    Die() {
        this.state = 2;

        this.PlayAnimationLoop(1);
      
    }
}

class FloppyDerpTube extends GameObject 
{
    constructor(position, tubeGap, tube1Y, tube2Y, tubeImg1, tubeImg2, tubeImg3) {
        super(position);

        this.gap = tubeGap;
        this.t1Y = tube1Y; //posicion y del tubo inferior
        this.t2Y = tube2Y; //posicion y del tubo superior
        this.img1 = tubeImg1;
        this.img2 = tubeImg2;
        this.img3 = tubeImg3;//sprites q se usan para dibujar los tubos
    }

    Draw(ctx) 
    {
        ctx.drawImage(this.img1, this.position.x, this.t1Y);//recibe la imagen la posicion x y la coordenada y(inicio tubo inferior)
        ctx.drawImage(this.img3, this.position.x, this.t1Y + 32, 32, 300);//(cuerpo del tubo se dibuja debajo del borde con un ancho de 32 y largo de 300 hacia abajo)
        ctx.drawImage(this.img2, this.position.x, this.t2Y);//posicion borde del tubo superior
        ctx.drawImage(this.img3, this.position.x, this.t2Y, 32, -300);//cuerpo del tubo superior hacia arriba
    }

    Update(deltaTime) {
        this.position.x -= game.scrollVelocity * deltaTime; //movimiento scrool
    }
}



//Enemies
class Enemy extends SpriteObject {
   /* constructor(initialPosition, img, player, sceneLimits) {
        super(initialPosition, 0, 1, img);*///NEW
        constructor(initialPosition, img, player) {
        super(initialPosition, 0, 0.1, img);
     //Recibe: posición inicial, imagen, referencia al jugador, y límites del escenario.
        this.player = player;
        //this.sceneLimits = sceneLimits;

        this.speed = 100;
        this.life = 1;
        this.flipX =true;
        //Velocidad: 100.
        //Velocidad: 100.
        //Radio de colisión: 18.
        this.boundingRadious = 18;
        this.boundingRadious2 = this.boundingRadious * this.boundingRadious;
    }

    Update(deltaTime) {
        // always face the player. Avanza en esa dirección.
        /*this.rotation = Math.atan2(
            this.player.position.y - this.position.y,
            this.player.position.x - this.position.x
        ) + PIH;*/

        // move forwards
       /* this.position.x += Math.cos(this.rotation - PIH) * this.speed * deltaTime;
        this.position.y += Math.sin(this.rotation - PIH) * this.speed * deltaTime;*/
        this.position.x -=  this.speed * deltaTime;
        //this.position.y -= Math.sin(this.rotation - PIH) * this.speed * deltaTime;
    }

    //Dibuja una sección del sprite.Dibuja un círculo semitransparente de colisión.
    Draw(ctx) {
        //super.DrawSection(ctx, 149, 182, 31, 46);//NEW COMENTADO
        super.Draw(ctx);//yo pq no sabia
        //super.DrawSection(ctx, 120,20,42,40);

        DrawFillCircle(ctx, this.position.x, this.position.y, this.boundingRadious, "rgba(255, 0, 0, 0.25)");
    }
 //Resta vida devuelve false si no muere y true si muere
    Damage(damage) {
        this.life -= damage;
        if (this.life <= 0) {
            this.life = 0;
            return true;
        }
        return false;
    }
   
}




// initialize the game
if (game === null)
    game = new FloppyDerp();