import fetch from "node-fetch";

const URI_PREFIX = "http://localhost:9200/";
const INDEX = "groups";

export default function () {
    return {
        addTeam: internal_addTeam,
        updateGroup: internal_updateGroup,
        getGroup: internal_getGroup,
        createGroup: internal_createGroup,
        getGroups: internal_getGroups,
        deleteGroup: internal_deleteGroup,
        deleteTeam: internal_deleteTeam,
        searchTeam: internal_searchTeam
    };

    //DONE
    function internal_addTeam(groupId, updatedGroup, userId) {
        console.log("Updating group in Elasticsearch with new team:", updatedGroup);
        const uri = `${URI_PREFIX}${INDEX}/_doc/${groupId}`;
    
        return fetch(uri, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedGroup),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to update group: ${response.statusText}`);
                }
                return response.json();
            })
            .then((result) => {
                console.log("Group successfully updated in Elasticsearch:", result);
                return result;
            })
            .catch((error) => {
                console.error("Error updating group in Elasticsearch:", error.message);
                throw error;
            });
    }

    function internal_searchTeam(groupId, team, userId) {
        console.log("Updating group in Elasticsearch with new team:", team);

        
    }
    

    function internal_updateGroup(groupId, groupUpdater, userId) {
        console.log("Updating group in Elasticsearch:", groupUpdater);

        return internal_getGroup(groupId) // Usa a função já existente
            .then(existingGroup => {
                    // Mesclar os novos valores com os existentes
                    const updatedGroup = {
                        id: existingGroup.id, 
                        name: groupUpdater.name,
                        description: groupUpdater.description, 
                        userId: existingGroup.userId, // Mantém inalterado
                        teams: existingGroup.Teams || [], // Mantém inalterado
                    };

                    // Atualiza o grupo no ElasticSearch
                    const uri = `${URI_PREFIX}${INDEX}/_doc/${groupId}`;
                    return fetch(uri, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(updatedGroup),
                    });
            })
            .then(rsp => rsp.json())
            .then(data => {
                return data;
            })
            .catch(err => {    
                throw err;
            });
    }

    function internal_getGroup(groupId) {
        const uri = `${URI_PREFIX}${INDEX}/_doc/${groupId}`;
        console.log(`Fetching group with ID ${groupId} from ${uri}`);
        return fetch(uri)
            .then((rsp) => {
                if (!rsp.ok) {
                    throw new Error(`Failed to fetch group: ${rsp.statusText}`);
                }
                return rsp.json();
            })
            .then((data) => {
                if (!data || !data._source) {
                    throw new Error("Grupo não encontrado.");
                }
                console.log("Fetched group from Elasticsearch:", data._source);
                return { id: data._id, ...data._source }; // Retorna o grupo com ID incluído
            })
            .catch((error) => {
                console.error("Error fetching group:", error.message);
                throw error;
            });
    }
    
    function internal_createGroup(groupID, groupData) {
        console.log("Creating group in Elasticsearch:", groupData);
    
        const uri = `${URI_PREFIX}${INDEX}/_doc/${groupID}`; // Certifique-se de que URI_PREFIX e INDEX estão definidos

        return fetch(uri, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(groupData),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to create group: ${response.statusText}`);
                }
                return response.json();
            })
            .then((result) => {
                console.log("Group successfully created in Elasticsearch:", result);
                return result;
            })
            .catch((error) => {
                console.error("Error creating group in Elasticsearch:", error.message);
                throw error;
            });
    }
    

    function internal_getGroups(userId) {
        const uri = `${URI_PREFIX}${INDEX}/_search`;
        console.log(`Fetching groups for userId: ${userId}`);
        return fetch(uri, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                query: {
                    match: { userId: userId }, // Certifique-se de que o campo `userId` está correto no índice
                },
            }),
        })
            .then((rsp) => rsp.json())
            .then((rspElastic) => {
                const groups = rspElastic.hits.hits.map((doc) => ({
                    id: doc._id,
                    ...doc._source,
                }));
                console.log("Fetched groups from Elasticsearch:", groups);
                return groups;
            })
            .catch((err) => {
                console.error("Error fetching groups from Elasticsearch:", err.message);
                throw err;
            });
    }
    

    function internal_deleteGroup(groupId) {
        const uri = `${URI_PREFIX}${INDEX}/_doc/${groupId}`;
        return fetch(uri, { method: "DELETE" }).catch((err) => {
            console.error("Error deleting group:", err.message);
            throw err;
        });
    }

    
    function internal_deleteTeam(groupId, teamName) {
        const uri = `${URI_PREFIX}${INDEX}/_update/${groupId}`;
        return fetch(uri, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                script: {
                    source: "ctx._source.teams.removeIf(t -> t.name == params.teamName);",
                    params: { teamName },
                },
            }),
        }).catch((err) => {
            console.error("Error deleting team:", err.message);
            throw err;
        });
    }
}
