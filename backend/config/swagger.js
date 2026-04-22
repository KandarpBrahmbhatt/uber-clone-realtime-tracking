import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "My API Documentation",
      version: "1.0.0",
      description: "Swagger API docs for my project",
    },
    servers: [
      {
        url: "http://localhost:5000",
      },
    ],
  },
//   apis: ["./routes/*.js"], // path to your route files
apis: ["./routes/**/*.js"]
};

const swaggerSpec = swaggerJSDoc(options);

export { swaggerUi, swaggerSpec };