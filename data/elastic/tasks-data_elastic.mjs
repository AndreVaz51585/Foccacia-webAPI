//curl -X PUT http://localhost:9200/group

// Create a Group
//curl -X POST --data '{ "title" : "group1" , "description" : "group 1 elastic", "userId": "iduser" }' -H "Content-Type: application/json" http://localhost:9200/groups/_doc

import {MAX_LIMIT} from '../../services/services-constants.mjs'
import {get, post, del, put} from './fetch-wrapper.mjs'
import uriManager from './uri-manager.mjs'


export default function (indexName = 'group') {

    const URI_MANAGER = uriManager(indexName)

    return {
        getGroups: getGroups,
        getGroup: getGroup,
        updateGroup: updateGroup,
        createGroup: createGroup,
        deleteGroup: deleteGroup
    }

    async function getGroups(userId, q, skip, limit) {
        const query = {
            query: {
              match: {
                "userId": userId
              }
            }
          }
        return post(URI_MANAGER.getAll(), query)
            .then(body => body.hits.hits.map(createGroupFromElastic))
            .then(filterGroups)

        function filterGroups(groups) {
            const predicate = q ? t => t.title.includes(q) : t => true
            const retGroups = groups.filter(predicate)
            
            const end = limit != MAX_LIMIT ? (skip+limit) : retGroups.length
            return retGroups.slice(skip,  end)
        }

    }

    async function getGroup(userId, groupId) {
        return get(URI_MANAGER.get(groupId))
            .then(verifyGroups)

        function verifyGroups(group) {
            return group.found && group._source.userId == userId ? createGroupFromElastic(group) : undefined
        }
    }

    async function createGroup(userId, groupRepresentation) {
        groupRepresentation.userId = userId
        return post(URI_MANAGER.create(), groupRepresentation)
            .then(body => { groupRepresentation.id = body._id; return groupRepresentation })
    }

    async function updateGroup(groupId, groupRepresentation) {
        return put(URI_MANAGER.update(groupId), groupRepresentation)
    }

    async function deleteGroup(id) {
        return del(URI_MANAGER.delete(id), )
            .then(body => body._id)
    }


    function createGroupFromElastic(groupElastic) {
        let group = Object.assign({id: groupElastic._id}, groupElastic._source)
        return group
    }
}