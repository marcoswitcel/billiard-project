var _a;
import { Color } from './color.js';
import { Rectangle } from './shape.js';
import { drawRect, drawText } from './utils.js';
import { vec2 } from './vec2.js';
export class GUIGlobals {
    constructor() {
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseClickedX = 0;
        this.mouseClickedY = 0;
        this.clickedInThisFrame = false;
        this.timestampLastUpdated = 0;
        this.mouseDown = false;
    }
    /**
     *
     * @param {HTMLCanvasElement} canvas
     */
    setupListeners(canvas) {
        canvas.addEventListener('pointerdown', event => {
            this.mouseDown = true;
        });
        canvas.addEventListener('pointermove', event => {
            const boundings = canvas.getBoundingClientRect();
            this.mouseX = (event.clientX - boundings.x) * (canvas.width / canvas.clientWidth);
            this.mouseY = (event.clientY - boundings.y) * (canvas.height / canvas.clientHeight);
        });
    }
    /**
     * @param {number} deltaTime
     */
    update(deltaTime) {
        theGUIGlobals.timestampLastUpdated = deltaTime;
        theGUIGlobals.clickedInThisFrame = this.mouseDown;
        if (this.mouseDown) {
            theGUIGlobals.mouseClickedX = theGUIGlobals.mouseX;
            theGUIGlobals.mouseClickedY = theGUIGlobals.mouseY;
        }
        else {
            theGUIGlobals.mouseClickedX = 0;
            theGUIGlobals.mouseClickedY = 0;
        }
        this.mouseDown = false;
    }
    /**
     * Usado pela classe `Button` para gerar ids novos e únicos para suas instâncias
     * @returns
     */
    static buttonId() {
        return ++this.buttonSequencial;
    }
}
/**
 * @private
 */
GUIGlobals.buttonSequencial = 0;
;
export const theGUIGlobals = new GUIGlobals;
export const sDescription = Symbol('Button.description');
export class Button {
    constructor() {
        /**
         * @type {number}
         */
        this.fontSize = 14;
        /**
         * @type {string}
         */
        this.fontFamily = 'monospace';
        /**
         * @type {Color}
         */
        this.textColor = new Color(0, 0, 0);
        /**
         * @type {number}
         */
        this.id = GUIGlobals.buttonId();
        /**
         * @type {GUIGlobals}
         */
        this.gui = theGUIGlobals;
        /**
         * @type {string|null}
         */
        this[_a] = null;
        /**
         * @todo João, avaliar se essa é a melhor forma de fazer os handlers, por hora fica assim
         * @type {(() => void)[]|null}
         */
        this.handlers = null;
        this.text = `botão@${this.id}`;
        this.hover = false;
        this.active = false;
        this.targetArea = new Rectangle(vec2(0, 0), vec2(100, 100), 'white');
        this.backgroundColor = new Color(0, 0, 0);
        this.highlightBackgroundColor = this.backgroundColor.copy().darken(0.9);
        this.timestampLastUpdated = 0;
    }
    get width() {
        return this.targetArea.size.x;
    }
    get height() {
        return this.targetArea.size.y;
    }
    get isClicked() {
        return this.hover && this.gui.clickedInThisFrame;
    }
    // @todo João implementar alguma forma de oclusão para poder criar overlays e considerar botões sobrepostos
    /**
     * @param {Color} color
     */
    setBackgroundColorWithHighlightColor(color, darkenBy = 0.9) {
        this.backgroundColor = color;
        this.highlightBackgroundColor = color.copy().darken(darkenBy);
    }
    updateState() {
        this.hover = isPointInsideRect(this.gui.mouseX, this.gui.mouseY, this.targetArea.position.x, this.targetArea.position.y, this.targetArea.size.x, this.targetArea.size.y);
    }
    /**
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        let color = this.hover ? this.highlightBackgroundColor : this.backgroundColor;
        if (this.gui.clickedInThisFrame && this.hover) {
            color = this.highlightBackgroundColor.copy().darken(0.9);
        }
        drawRect(ctx, color.toString(), this.targetArea.position.x, this.targetArea.position.y, this.targetArea.size.x, this.targetArea.size.y);
        drawText(ctx, this.text, this.targetArea.position.copy().add(this.targetArea.size.copy().div(2)), this.fontSize, this.textColor.toString(), this.fontFamily, 'center', 'middle');
    }
    resizeToFitContent(margin = 0) {
        this.targetArea.size.x = this.text.length * this.fontSize * 0.75 + (margin * 2);
        this.targetArea.size.y = this.text.split('\n').length * this.fontSize * 1.1 + (margin * 2);
    }
}
_a = sDescription;
/**
 * @param {number} pX
 * @param {number} pY
 * @param {number} rX
 * @param {number} rY
 * @param {number} rW
 * @param {number} rH
 */
export function isPointInsideRect(pX, pY, rX, rY, rW, rH) {
    const result = (pX >= rX && pX <= (rX + rW)) && (pY >= rY && pY <= (rY + rH));
    return result;
}
