/**
 * Manages the data on memory
 */


import * as appErrors from '../foccacia-errors.mjs';

// Funções para manipular os grupos em memória
let nextGroupId = 0;

function group(name, description, userId, teams = []) {
    this.id = ++nextGroupId;
    this.name = name;
    this.description = description;
    this.userId = userId;
    this.teams = teams;
}

const GROUPS = [
    new group("name1", "description", 1, []),
    new group("name2", "description2", 2, []),
    new group("name3", "description3", 1, []),
];


export function createGroups(groupRepresentation, userId) {
    console.log("groupRepresentation", groupRepresentation);
    console.log("userId", userId);
    const newGroup = new group(
        groupRepresentation.name,
        groupRepresentation.description,
        userId
    );
    GROUPS.push(newGroup);
    return Promise.resolve(newGroup);
}



export function addTeamToGroup(groupId, team) {
    const group = GROUPS.find(g => g.id == groupId);
    if (!group) {
        return Promise.reject(appErrors.groupNotFound(null, groupId));
    }
    group.teams.push(team);
    return Promise.resolve(group);
}

export function getGroupsByUser(userId) {
    return Promise.resolve(GROUPS);
}

// export function getGroupsByUser(userId) {
//     return Promise.resolve(GROUPS.filter(group => group.userId == userId));
// }

export function removeGroup(groupId, userId) {
    const idxToRemove = GROUPS.findIndex(group => group.id == groupId && group.userId == userId);
    if (idxToRemove !== -1) {
        GROUPS.splice(idxToRemove, 1);
        return Promise.resolve(groupId);
    }
    return Promise.reject(appErrors.groupNotFound(null, groupId));
}
