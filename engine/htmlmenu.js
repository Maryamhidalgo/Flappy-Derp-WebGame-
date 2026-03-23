class HTMLMenu 
{ //recibe el juego, el selector del contenedor del menu, el selector del contenedor del canvas, el canvas,  un booleano que indica si el menú debe cubrir el canvas completamente 
    constructor(game, menuContainerSelector, canvasContainerSelector, canvas, coverCanvas = true) {
        this.game = game;

        this.container = document.querySelector(menuContainerSelector);////Busca en el DOM el elemento que coincide con el selector del menú
        this.canvasContainer = document.querySelector(canvasContainerSelector);////Busca en el DOM el elemento que coincide con el selector del canvas

        this.elements = [];//los elementos
        this.buttons = []; //los botones
        this.canvas = canvas;
        this.coverCanvas = coverCanvas;
    }

    Start() {
        this.buttons = [];

        // setup the size of the container and the canvas container to the size of the canvas
        if (this.coverCanvas) 
        {
            this.container.setAttribute('style', `width: ${this.canvas.width}px; height: ${this.canvas.height}px;`);
            this.canvasContainer.setAttribute('style', `width: ${this.canvas.width}px; height: ${this.canvas.height}px;`);
        }
    }
    SetupElements(elementsSelectors) 
    { //toma un array de selectores CSS.
        elementsSelectors.forEach(selector => {
            this.elements[selector] = document.querySelector(selector);// busca el elemento en el DOM y lo guarda
        });
    }
//Toma un array de objetos (cada uno con un boton y una funcion callback)
    SetupButtons(buttonsSelectorsAndCallbacks) {
        this.buttons = buttonsSelectorsAndCallbacks.map(button =>
            document.querySelector(button.selector));// busca en el dom un elemento que coincide con el selector crea un objeto bototn .map() y  guarda en un array de botones

        for (let i = 0; i < this.buttons.length; i++) 
        {
            this.buttons[i].addEventListener('click', buttonsSelectorsAndCallbacks[i].callback);//al hacer click en un boton se ejecuta su acción correspondiente
        }
    }

    SetContainerStyle(style) //aplica estilos CSS directamente al contenedor del menú
    {
        this.container.setAttribute('style', style);
    }
}
