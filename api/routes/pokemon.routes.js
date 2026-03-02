const express = require('express');
const router = express.Router();
const controller = require('../controllers/pokemon.controller');

/**
 * @swagger
 * /api/pokemon:
 *   get:
 *     summary: Lista todos los pokémon
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Filtrar por tipo (ej. fire, water, grass)
 *     responses:
 *       200:
 *         description: Lista de pokémon
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get('/', controller.getAll);

/**
 * @swagger
 * /api/pokemon/stats/types:
 *   get:
 *     summary: Conteo de pokémon agrupado por tipo
 *     responses:
 *       200:
 *         description: Array de { type, count } ordenado por cantidad
 */
router.get('/stats/types', controller.getTypeStats);

/**
 * @swagger
 * /api/pokemon/stats/top-attack:
 *   get:
 *     summary: Top 10 pokémon con mayor ataque
 *     responses:
 *       200:
 *         description: Array con los 10 pokémon de más ataque
 */
router.get('/stats/top-attack', controller.getTopAttack);

/**
 * @swagger
 * /api/pokemon/{id}:
 *   get:
 *     summary: Obtiene un pokémon por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del pokémon (1-151)
 *     responses:
 *       200:
 *         description: Datos del pokémon
 *       400:
 *         description: ID no es un número
 *       404:
 *         description: Pokémon no encontrado
 */
router.get('/:id', controller.getById);

module.exports = router;
