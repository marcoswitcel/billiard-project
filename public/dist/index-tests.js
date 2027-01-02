import { DemonstrationScene } from './scenes/demonstration-scene.js';
import { Params } from './params.js';
import { Scene01 } from './scenes/scene01.js';
import { Scene02 } from './scenes/scene02.js';
import { Scene03 } from './scenes/scene03.js';
import { Scene04 } from './scenes/scene04.js';
import { Scene05 } from './scenes/scene05.js';
import { Scene06 } from './scenes/scene06.js';
import { Scene07 } from './scenes/scene07.js';
import { Scene08 } from './scenes/scene08.js';
import { drawText, isFullScreen } from './utils.js';
import { vec2 } from './vec2.js';
import { appDefaults } from './game-context.js';
console.log('Olá mundo');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const application = {
    state: 'running',
};
if (!(ctx instanceof CanvasRenderingContext2D))
    throw new Error('CanvasRenderingContext2D');
/**
 * @type {HTMLSelectElement|HTMLElement|null}
 */
const select = document.getElementById('scene');
/**
 * @type {HTMLDivElement|HTMLElement|null}
 */
const app = document.getElementById('app');
if (!(select instanceof HTMLSelectElement))
    throw new Error('HTMLSelectElement');
if (!(app instanceof HTMLDivElement))
    throw new Error('HTMLDivElement');
canvas.width = appDefaults.width;
canvas.height = appDefaults.height;
app.append(canvas);
const updateScene = () => {
    const classType = scenes[select.value];
    if (classType) {
        if (scene)
            scene.cleanup();
        scene = new classType(ctx);
        scene.setup();
    }
};
/**
 * @type {DemonstrationScene|null}
 */
let scene = null;
/**
 * @type {Record<string, new (...args : any[]) => DemonstrationScene>}
 */
const scenes = {
    scene01: Scene01,
    scene02: Scene02,
    scene03: Scene03,
    scene04: Scene04,
    scene05: Scene05,
    scene06: Scene06,
    scene07: Scene07,
    scene08: Scene08,
};
const parameters = new URLSearchParams(window.location.search);
if (parameters.has('scene')) {
    select.value = parameters.get('scene') || '';
}
updateScene();
let lastTimestamp = 0;
// usado para saber qual era a taxa de refresh no momento que o programa iniciou... o refresh pode mudar, mas por hora
// não considero isso
let baseDeltaTime = 0;
requestAnimationFrame(function loop(timestamp) {
    requestAnimationFrame(loop);
    if (baseDeltaTime === 0 && lastTimestamp !== 0) {
        baseDeltaTime = timestamp - lastTimestamp;
    }
    if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
        return;
    }
    const deltaTime = timestamp - lastTimestamp;
    const deltaTimeMs = Math.min(deltaTime, baseDeltaTime) / 1000;
    if (scene) {
        // @note João, considerar pausar ou definir um limite máximo de valor para o deltaTime ou no update da física.
        // Usei um deltaTime base pra evitar erros por suspensão da thread do navegador, ou hibernação do computador.
        // É uma solução incompleta para o problema de interrupções na thread, ainda vale considerar limitar a nível de simulação
        // o deltaTime máximo.
        // const DELTA_TIME_MAX_SPAN = 0.016;
        if (application.state === 'running')
            scene.update(deltaTimeMs * Params.get('speedFactor', 1));
        scene.render();
    }
    if (application.state === 'paused') {
        drawText(ctx, 'pausado', vec2(10, ctx.canvas.height - 40), 40, 'white', 'monospace', 'left', 'middle');
    }
    lastTimestamp = timestamp;
});
select.addEventListener('change', updateScene);
/**
 * @todo João, notei um @bug aqui, quando em fullscreen o cálculo da posição do click muda...
 * Avaliar e corrigir em todos locais apropriados
 */
canvas.addEventListener('dblclick', event => {
    canvas.requestFullscreen();
});
window.addEventListener('resize', () => {
    /* if (isFullScreen()) {
      canvas.width = 800 * 2;
      canvas.height = 600 * 2;
    } else {
      canvas.width = 800;
      canvas.height = 600;
    } */
});
document.addEventListener('keyup', event => {
    if (event.code === 'KeyP') {
        application.state = (application.state === 'running') ? 'paused' : 'running';
    }
});
Params.eventTarget.addEventListener('set.scene', (e) => {
    window.location.reload();
});
