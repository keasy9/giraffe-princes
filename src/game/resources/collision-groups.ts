import {CollisionGroup, CollisionGroupManager} from 'excalibur';

const player = CollisionGroupManager.create('player');
const obstacle = CollisionGroupManager.create('obstacle');
const world = CollisionGroupManager.create('world');

export const CollisionGroups = {
    player: CollisionGroup.collidesWith([ obstacle, world ]),
}
