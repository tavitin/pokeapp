const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PokeStack API',
      version: '1.0.0',
      description: 'API para consultar datos de los primeros 151 pokémon',
    },
    servers: [{ url: 'http://localhost:3001' }],
  },
  // Ruta absoluta para que funcione tanto en producción como en tests
  apis: [path.join(__dirname, 'routes', '*.js')],
};

module.exports = swaggerJsdoc(options);
