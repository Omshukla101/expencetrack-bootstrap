const path = require('path');
const express = require('express');
const cors = require('cors');
const { sequelize, connectDB } = require('./utils/connectDB');
require('./models/Expense');

const expenseRoutes = require('./routes/expenseRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve frontend files explicitly without exposing backend source files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/script.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'script.js'));
});

app.use('/expenses', expenseRoutes);

const startServer = async () => {
    try {
        await connectDB();
        await sequelize.sync();
        console.log('Expenses table synced successfully');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Server startup error:', err.message);
        process.exit(1);
    }
};

startServer();
