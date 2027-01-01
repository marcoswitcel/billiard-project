import { Circle } from '../circle.js';
import { LineSegmentConstraint } from '../constraints.js';
import { DemonstrationScene } from './demonstration-scene.js';
import { Entity } from '../entity.js';
import { Params } from '../params.js';
import { PhysicsSolver } from '../physics-solver.js';
import { Camera, render, RenderParams } from '../render.js';
import { drawRect, between } from '../utils.js';
import { vec2 } from '../vec2.js';
export class Scene08 extends DemonstrationScene {
    /**
     * @param  ctx
     */
    constructor(ctx) {
        super();
        this.physicsSolver = new PhysicsSolver();
        this.renderParams = new RenderParams();
        this.ctx = ctx;
        this.camera = new Camera(vec2(265, 200), vec2(this.ctx.canvas.width, this.ctx.canvas.height));
    }
    setup() {
        this.physicsSolver.entities.push(new Entity(vec2(250, 200), vec2(0, 0), new Circle(vec2(250, 200), 10, '#00F')));
        // linha horizontal abaixo da bola
        this.physicsSolver.constraints.push(new LineSegmentConstraint(vec2(200, 250), vec2(300, 250)));
        // linha diagonal
        this.physicsSolver.constraints.push(new LineSegmentConstraint(vec2(300, 425), vec2(400, 375)));
        this.ctx.canvas.addEventListener('wheel', (event) => {
            this.camera.scale = between(this.camera.scale + event.deltaY * 0.001, 0.1, 2);
        });
        document.addEventListener('keydown', (event) => {
            const speedFactor = Params.get('speedFactor', 1);
            if (event.key === '+') {
                Params.set('speedFactor', between(speedFactor + 0.01, 0, 10));
            }
            else if (event.key === '-') {
                Params.set('speedFactor', between(speedFactor - 0.01, 0, 10));
            }
        });
    }
    /**
     * @param deltaTimeMs
     */
    update(deltaTimeMs) {
        this.physicsSolver.update(deltaTimeMs);
    }
    render() {
        // background 
        drawRect(this.ctx, '#000', 0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        // this.camera.position = this.physicsSolver.entities[0].currentPosition.copy();
        render(this.ctx, this.physicsSolver, this.camera, this.renderParams);
    }
}
