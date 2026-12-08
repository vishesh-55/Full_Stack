//39 (A)
const express = require("express");
const mongoose = require("mongoose");
const app = express();

app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/ExpenseDB");

// Expense Model
const Expense = mongoose.model("Expense", {
    user: String,
    amount: Number,
    category: String,
    date: Date
});

// Add Expense
app.post("/add", async (req, res) => {
    const expense = await Expense.create(req.body);
    res.json(expense);
});

// View Expenses
app.get("/expenses", async (req, res) => {
    const data = await Expense.find();
    res.json(data);
});

// Update Expense
app.put("/update/:id", async (req, res) => {
    const data = await Expense.findByIdAndUpdate(
        req.params.id, req.body, { new: true }
    );
    res.json(data);
});

// Delete Expense
app.delete("/delete/:id", async (req, res) => {
    await Expense.findByIdAndDelete(req.params.id);
    res.send("Expense Deleted");
});

// Monthly Total and Budget Alert
app.get("/budget", async (req, res) => {
    const expenses = await Expense.find();
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const budget = 10000;

    res.json({
        total,
        alert: total > budget ? "Budget Exceeded!" : "Within Budget"
    });
});

// CSV Export
app.get("/export", async (req, res) => {
    const data = await Expense.find();
    let csv = "Amount,Category,Date\n";

    data.forEach(e => {
        csv += `${e.amount},${e.category},${e.date}\n`;
    });

    res.header("Content-Type", "text/csv");
    res.attachment("expenses.csv");
    res.send(csv);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
