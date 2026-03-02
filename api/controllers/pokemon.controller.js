const service = require('../services/pokemon.service');

exports.getAll = async (req, res, next) => {
  try {
    const { type } = req.query;
    const data = await service.getAll(type);
    res.json({ data });
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID must be a number' });
    }

    const pokemon = await service.getById(id);
    if (!pokemon) {
      return res.status(404).json({ error: 'Pokemon not found' });
    }

    res.json({ data: pokemon });
  } catch (err) {
    next(err);
  }
};

exports.getTypeStats = async (req, res, next) => {
  try {
    const stats = await service.getTypeStats();
    res.json({ data: stats });
  } catch (err) {
    next(err);
  }
};

exports.getTopAttack = async (req, res, next) => {
  try {
    const top = await service.getTopAttack();
    res.json({ data: top });
  } catch (err) {
    next(err);
  }
};
