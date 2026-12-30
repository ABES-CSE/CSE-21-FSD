
const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();

// Define GraphQL schema
const schema = buildSchema(`
    type Query {
        hello: String
    }
`);

// Define resolver
const root = {
    hello: () => {
        return "Hello GraphQL!";
    }
};

// GraphQL endpoint
app.use('/graphql', graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
}));

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
