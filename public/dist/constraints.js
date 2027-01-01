import { Entity } from './entity.js';
import { closestPointOnSegment } from './utils.js';
import { Vec2, vec2 } from './vec2.js';
/**
 * @typedef {(a: Entity, c: Constraint) => void} ConstraintReportHandler
 */
export class Constraint {
    /**
     *
     * @param {Entity[]} entities
     * @param {ConstraintReportHandler|null} reportConstraint
     */
    applyConstraint(entities, reportConstraint = null) { }
}
export class CircleConstraint extends Constraint {
    /**
     *
     * @param {Vec2} position
     * @param {number} radius
     */
    constructor(position, radius) {
        super();
        /**
         * @type {Vec2} position
         */
        this.position = vec2(0, 0);
        /**
         * @type {number} radius
         */
        this.radius = 0;
        this.position = position;
        this.radius = radius;
    }
    /**
     *
     * @param {Entity[]} entities
     */
    applyConstraint(entities) {
        for (const entity of entities) {
            const toObj = entity.currentPosition.copy().sub(this.position);
            const dist = toObj.length();
            if (dist > this.radius - entity.shape.radius) {
                const n = toObj.normalized();
                entity.currentPosition = this.position.copy().add(n.mul(this.radius - entity.shape.radius));
            }
        }
    }
}
export class RectangleConstraint extends Constraint {
    /**
     *
     * @param {Vec2} position
     * @param {number} width
     * @param {number} height
     * @param {number} rotation
     */
    constructor(position, width, height, rotation, collisionElasticity = 1) {
        super();
        /**
         * @type {Vec2} position - centro do retângulo
         */
        this.position = vec2(0, 0);
        /**
         * @type {number} width
         */
        this.width = 0;
        /**
         * @type {number} height
         */
        this.height = 0;
        /**
         * @type {number} rotation
         */
        this.rotation = 0;
        /**
         * @type {number} rotation
         */
        this.collisionElasticity = 1;
        this.position = position;
        this.width = width;
        this.height = height;
        this.rotation = rotation;
        this.collisionElasticity = collisionElasticity;
    }
    /**
     * @note João, por hora esse método só funciona pra retângulo aonde as bordas estejam paralelas
     * às bordas da tela.
     * @param {Entity[]} entities
     */
    applyConstraint(entities) {
        for (const entity of entities) {
            if (entity.currentPosition.y + entity.shape.radius > this.position.y + this.height / 2) {
                entity.oldPosition.y = this.position.y + this.height / 2 - entity.shape.radius + (entity.currentPosition.y - entity.oldPosition.y) * this.collisionElasticity;
                entity.currentPosition.y = this.position.y + this.height / 2 - entity.shape.radius;
            }
            if (entity.currentPosition.y - entity.shape.radius < this.position.y - this.height / 2) {
                entity.oldPosition.y = this.position.y - this.height / 2 + entity.shape.radius + (entity.currentPosition.y - entity.oldPosition.y) * this.collisionElasticity;
                entity.currentPosition.y = this.position.y - this.height / 2 + entity.shape.radius;
            }
            if (entity.currentPosition.x + entity.shape.radius > this.position.x + this.width / 2) {
                entity.oldPosition.x = this.position.x + this.width / 2 - entity.shape.radius + (entity.currentPosition.x - entity.oldPosition.x) * this.collisionElasticity;
                entity.currentPosition.x = this.position.x + this.width / 2 - entity.shape.radius;
            }
            if (entity.currentPosition.x - entity.shape.radius < this.position.x - this.width / 2) {
                entity.oldPosition.x = this.position.x - this.width / 2 + entity.shape.radius + (entity.currentPosition.x - entity.oldPosition.x) * this.collisionElasticity;
                entity.currentPosition.x = this.position.x - this.width / 2 + entity.shape.radius;
            }
        }
    }
}
/**
 * @note João, talvez será necessário fazer uma variante da 'LineSegmentConstraint' que considere o raios das esferas...
 */
export class LineSegmentConstraint extends Constraint {
    /**
     *
     * @param {Vec2} start
     * @param {Vec2} end
     * @param {number} collisionElasticity
     */
    constructor(start, end, collisionElasticity = 1) {
        super();
        /**
         * @type {Vec2} start
         */
        this.start = vec2(0, 0);
        /**
         * @type {Vec2} end
         */
        this.end = vec2(0, 0);
        /**
         * @type {number} rotation
         */
        this.collisionElasticity = 1;
        this.start = start;
        this.end = end;
        this.collisionElasticity = collisionElasticity;
    }
    /**
     *
     * @param {Entity[]} entities
     * @param {((a: Entity, c: Constraint) => void)|null} reportConstraint
     */
    applyConstraint(entities, reportConstraint) {
        const abX = this.end.x - this.start.x;
        const abY = this.end.y - this.start.y;
        const len = Math.hypot(abX, abY) || 1;
        // @wip João, a constraint de linha é sensível e facilmente a bola atravessa a linha.
        // Um exemplo é quando a bola está perto da borda e a bola branca a atinge com velocidade elevada.
        // Acredito que o sistema de colisão das bolas a empurra para fora da constraint da linha...
        // @note 19/02/2025 Foi invertido a ordem das validações e a questão supracitada parece ter se resolvido...
        // No entando outro tipo de defeito foi observador com relação a aplicação de restrições de linhas em casos onde
        // mais de uma linha é cruzada simultâneamente.
        for (let i = 0; i < entities.length; i++) {
            const entity = entities[i];
            const radius = entity.shape.radius;
            const currentPosition = entity.currentPosition;
            const { closestX, closestY } = closestPointOnSegment(currentPosition, this.start, this.end);
            let nx = currentPosition.x - closestX;
            let ny = currentPosition.y - closestY;
            let distSq = nx * nx + ny * ny;
            if (distSq <= radius * radius) {
                let dist = Math.sqrt(distSq);
                // Fallback se o centro estiver exatamente sobre o segmento
                if (dist === 0) {
                    nx = -abY / len;
                    ny = abX / len;
                    dist = 0;
                }
                else {
                    nx /= dist;
                    ny /= dist;
                }
                // 1. Despenetração (empurra para fora da borda do segmento)
                const penetration = radius - dist;
                currentPosition.x += nx * penetration;
                currentPosition.y += ny * penetration;
                // 2. Reflexão da velocidade implícita (Verlet: v = pos - old)
                const vx = currentPosition.x - entity.oldPosition.x;
                const vy = currentPosition.y - entity.oldPosition.y;
                const vn = vx * nx + vy * ny;
                // Só reflete se estiver indo contra a normal
                if (vn < 0) {
                    const e = this.collisionElasticity;
                    const rvx = vx - (1 + e) * vn * nx;
                    const rvy = vy - (1 + e) * vn * ny;
                    entity.oldPosition.x = currentPosition.x - rvx;
                    entity.oldPosition.y = currentPosition.y - rvy;
                }
                if (reportConstraint) {
                    reportConstraint(entity, this);
                }
            }
        }
    }
}
