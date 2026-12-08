//38 (A)
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/QuizDB");

// User Model
const User = mongoose.model("User", {
    name: String,
    email: String,
    password: String,
    role: { type: String, default: "student" }
});

// Quiz Model
const Quiz = mongoose.model("Quiz", {
    title: String,
    duration: Number,
    questions: [{
        question: String,
        options: [String],
        answer: Number
    }]
});

// Result Model
const Result = mongoose.model("Result", {
    student: String,
    quiz: String,
    score: Number
});

// Register
app.post("/register", async (req, res) => {
    const user = await User.create(req.body);
    res.json(user);
});

// Login
app.post("/login", async (req, res) => {
    const user = await User.findOne(req.body);
    if (!user) return res.status(401).send("Invalid login");
    res.json(user);
});

// Admin creates quiz
app.post("/quiz", async (req, res) => {
    const quiz = await Quiz.create(req.body);
    res.json(quiz);
});

// Get quizzes (hide answers)
app.get("/quiz", async (req, res) => {
    const quizzes = await Quiz.find();
    res.json(quizzes.map(q => ({
        _id: q._id,
        title: q.title,
        duration: q.duration,
        questions: q.questions.map(x => ({
            question: x.question,
            options: x.options
        }))
    })));
});

// Student submits answers
app.post("/submit/:id", async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).send("Quiz not found");

    const { student, answers, startedAt } = req.body;

    if (!Array.isArray(answers) ||
        answers.length !== quiz.questions.length ||
        answers.some(a => !Number.isInteger(a) || a < 0 || a >= 4))
        return res.status(400).send("Invalid answers");

    if (Date.now() - startedAt > quiz.duration * 60000)
        return res.status(400).send("Time is over");

    let score = 0;

    quiz.questions.forEach((q, i) => {
        if (answers[i] === q.answer) score++;
    });

    await Result.create({
        student,
        quiz: quiz.title,
        score
    });

    res.json({ message: "Quiz submitted", score });
});

// Leaderboard
app.get("/leaderboard", async (req, res) => {
    const results = await Result.find().sort({ score: -1 });
    res.json(results);
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
