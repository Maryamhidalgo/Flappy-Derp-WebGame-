class MainMenu extends HTMLMenu {
    constructor(game, canvas) 
    {    //el constructor de la clase HTMLMenu. Lo adapta al tamaño del canvas
        super(game, "#mainMenu", "#container", canvas, true);
    }

    Start() {
        super.Start();

        this.SetupElements([
            "#menuStart",
            "#menuCredits",
            '#credits'
        ]);

        this.SetupButtons([
            { selector: "#menuStart", callback: this.StartButton.bind(this) },
            { selector: "#menuCredits", callback: this.ShowCredits.bind(this)  },
        ]);
    }

    StartButton() {
        this.SetContainerStyle('left: -100%');
        this.game.OnMenuStartButton();
    }
    
    ShowMenu() {
        this.SetContainerStyle('left: 0%');
    }

    ShowCredits() {
        const creditsElement = this.elements["#credits"];

        const transitionDuration = parseFloat(window.getComputedStyle(creditsElement).transitionDuration) * 1000 || 1000;

        creditsElement.setAttribute('style', 'display: block; animation-play-state: running;');
        setTimeout(() => creditsElement.classList.add('show'), 0);

        creditsElement.onanimationend = () => {
            creditsElement.classList.remove('show');
            creditsElement.setAttribute('style', 'display: block; animation-play-state: paused;');
            setTimeout(() => {
                creditsElement.setAttribute('style', 'display: none; animation-play-state: paused;');
            }, transitionDuration);
        };
    }
} 

class GameOverMenu extends HTMLMenu {
    constructor(game, canvas) 
    {    //el constructor de la clase HTMLMenu. Lo adapta al tamaño del canvas
        super(game, "#GameOverMenu", "#container", canvas, true);
    }

    Start() {
        super.Start();

        this.SetupElements([
            "#TopScore",
            "#menuRestart",
            "#GameOverMenu"
        ]);

        this.SetupButtons([
            { selector: "#menuRestart", callback: this.ReStartButton.bind(this) },
            //{ selector: "#menuCredits", callback: this.ShowCredits.bind(this)  },
        ]);
    }

    ReStartButton() {
        this.game.OnMenuReStartButton();
    }

    ShowMenu(){
        this.elements["#GameOverMenu"].classList.add('show');
    }
    HideMenu(){
        this.elements["#GameOverMenu"].classList.remove('show');
    }

    SetGameScore(score)
    {   
        this.elements["#TopScore"].innerText= "MaxScore" + " " + score.toString();

    }
}