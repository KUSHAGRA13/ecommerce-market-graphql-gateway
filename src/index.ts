import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

import axios, { AxiosInstance } from 'axios';
import fs from 'fs';
import path from 'path';

const PORT = 4000;
const SPRING_BOOT_URL = 'http://localhost:8080';

const springBootApi: AxiosInstance = axios.create({
    baseURL: SPRING_BOOT_URL,
    timeout: 5000,
    headers: { 'Content-Type': 'application/json' },
});

const resolvers = {
    Mutation: {
        async signup(_: any, { email, password, phoneNumber }: any) {
            // ... (Your Axios logic to call Spring Boot) ...
            try {
                // const response = await springBootApi.post('/api/auth/signup', input);
                return { token: "dummy-jwt-token", userId: "101" };
            } catch (error: any) {
                // ... error handling ...
                throw new Error(error.response?.data?.message || "Registration failed.");
            }
        },
        async login(_: any, { email, password }: any) {
            // ... (Your Axios login logic) ...
            return { token: "dummy-jwt-token", userId: "101" };
        }
    },
    // ... other resolvers ...
};

// 3. Initialize Server and Start (The Fix)
async function startGatewayServer() {
    // Read the schema file (unchanged)
    const typeDefs = fs.readFileSync(
        path.join(__dirname, '../schema.graphql'),
        'utf8'
    );

    // Create the Apollo Server instance
    const server = new ApolloServer({
        typeDefs,
        resolvers,
    });

    // STARTING THE SERVER STANDALONE (Eliminates express app typing conflict)
    const { url } = await startStandaloneServer(server, {
        listen: { port: PORT },

        // Context setup: This function runs for every request
        context: async ({ req }) => {
            // Pass the token and the Axios instance to your resolvers
            return {
                token: req.headers.authorization || '',
                springBootApi: springBootApi
            };
        },
    });

    console.log(`🚀 Node.js Apollo Server ready at ${url}`);
}

startGatewayServer();