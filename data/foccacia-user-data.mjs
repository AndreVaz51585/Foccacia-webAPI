import fetch from "node-fetch";

const URI_PREFIX = "http://localhost:9200/";
const USERS_INDEX = "users";


export default function () {
    return {
        convertTokenToId,
        getUserByUsername,
        createUser,
        getUserById, // Adicionada para buscar usuário pelo ID
        getUserByToken, // Adicionada para buscar usuário pelo token
    };

    async function convertTokenToId(token) {
        const uri = `${URI_PREFIX}users/_search`;
        console.log(`Converting token to ID: ${token}`);
        try {
            const response = await fetch(uri, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: { term: { "token.keyword": token } }, // Use .keyword para buscas exatas
                }),
            });
    
            if (!response.ok) {
                throw new Error(`Failed to fetch user by token: ${response.statusText}`);
            }
    
            const result = await response.json();
            const userHit = result.hits.hits[0];
            if (!userHit) {
                throw new Error("User not found for the provided token.");
            }
    
            const user = {
                id: userHit._id,
                ...userHit._source,
            };
    
            console.log(`Token successfully converted to user:`, user);
            return user;
        } catch (error) {
            console.error("Error in convertTokenToId:", error.message);
            throw error;
        }
    }
    
    async function getUserByUsername(username) {
        const uriUserDocument = "http://localhost:9200/users/_search";
        try {
            const response = await fetch(uriUserDocument, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query: { match: { username } } }),
            });
            const data = await response.json();
            if (!data.hits.hits.length) return null;
            return { id: data.hits.hits[0]._id, ...data.hits.hits[0]._source };
        } catch (err) {
            console.error("Error fetching user by username:", err.message);
            throw err;
        }
    }

    async function createUser(username, email, password) {
        const nextId = await getNextUserId();
        const uri = `${URI_PREFIX}users/_doc/${nextId}?refresh=wait_for`; // Adicionado refresh=wait_for



        const newUser = {
            id: nextId,
            username,
            email,
            password,
            token: "ef604e80-a351-4d13-b78f-c888f3e63b6" + nextId ,
        };
    
        const response = await fetch(uri, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newUser),
        });
    
        if (!response.ok) {
            throw new Error(`Failed to create user: ${response.statusText}`);
        }
    
        return { id: (await response.json())._id, ...newUser };
    }
      

    async function getUserById(id) {
        const uri = `http://localhost:9200/users/_doc/${id}`;
        console.log(`Fetching user by ID: ${id}`);
        try {
            const response = await fetch(uri);
            if (!response.ok) {
                throw new Error(`Failed to fetch user by ID: ${response.statusText}`);
            }
            const user = await response.json();
            if (!user._source) {
                throw new Error("User not found.");
            }
            return { id: user._id, ...user._source };
        } catch (error) {
            console.error("Error fetching user by ID:", error.message);
            throw error;
        }
    }

    async function getUserByToken(token) {
        const uri = `${URI_PREFIX}users/_search`;
        try {
            const response = await fetch(uri, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: {
                        match: { token },
                    },
                }),
            });
    
            if (!response.ok) {
                throw new Error(`Failed to fetch user by token: ${response.statusText}`);
            }
    
            const data = await response.json();
            if (!data.hits || data.hits.hits.length === 0) {
                throw new Error("User not found.");
            }
    
            const user = data.hits.hits[0];
            return { id: user._id, ...user._source };
        } catch (error) {
            console.error("Error fetching user by token:", error.message);
            throw error;
        }
    }

     async function getNextUserId() {
            const uri = "http://localhost:9200/users/_count";
            const resp = await fetch(uri, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            });
        
            if (!resp.ok) {
                throw new Error("Erro ao obter número de utilizadores.");
            }
        
            const obj = await resp.json();
            return obj.count + 1; // Próximo ID é o número atual + 1
        }
}