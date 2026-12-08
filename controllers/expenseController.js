const Expense = require('../models/Expense');

const parseExpenseInput = (body = {}) => {
    const rawName = body.name ?? body.expenseName;
    const name = typeof rawName === 'string' ? rawName.trim() : '';
    const amount = Number(body.amount);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        return null;
    }

    return { name, amount };
};

const parseId = (rawId) => {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
};

// GET /expenses
const getAllExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll({
            order: [['id', 'ASC']]
        });
        return res.status(200).json(expenses);
    } catch (err) {
        return res.status(500).json({
            message: 'Error fetching expenses',
            error: err.message
        });
    }
};

// POST /expenses
const createExpense = async (req, res) => {
    try {
        const payload = parseExpenseInput(req.body);
        if (!payload) {
            return res.status(400).json({
                message: 'Valid expense name and positive amount are required'
            });
        }

        const expense = await Expense.create(payload);

        return res.status(201).json({
            message: 'Expense added successfully',
            expense
        });
    } catch (err) {
        return res.status(500).json({
            message: 'Error adding expense',
            error: err.message
        });
    }
};

// PUT /expenses/:id
const updateExpense = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ message: 'Please provide a valid expense id' });
        }

        const payload = parseExpenseInput(req.body);
        if (!payload) {
            return res.status(400).json({
                message: 'Valid expense name and positive amount are required'
            });
        }

        const expense = await Expense.findByPk(id);
        if (!expense) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        await expense.update(payload);

        return res.status(200).json({
            message: 'Expense updated successfully',
            expense
        });
    } catch (err) {
        return res.status(500).json({
            message: 'Error updating expense',
            error: err.message
        });
    }
};

// DELETE /expenses/:id
const deleteExpense = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ message: 'Please provide a valid expense id' });
        }

        const deletedCount = await Expense.destroy({ where: { id } });
        if (deletedCount === 0) {
            return res.status(404).json({ message: 'Expense not found' });
        }

        return res.status(200).json({
            message: 'Expense deleted successfully'
        });
    } catch (err) {
        return res.status(500).json({
            message: 'Error deleting expense',
            error: err.message
        });
    }
};

module.exports = {
    getAllExpenses,
    createExpense,
    updateExpense,
    deleteExpense
};
