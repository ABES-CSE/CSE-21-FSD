
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

// Connect MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/studentDB')
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

// Student Model
const Student = mongoose.model('Student', studentSchema);

// POST - Add student
app.post('/students', async (req, res) => {
    const student = await Student.create(req.body);
    res.json(student);
});

// GET - Retrieve all students
app.get('/students', async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// PUT - Update student
app.put('/students/:id', async (req, res) => {
    const student = await Student.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(student);
});

// DELETE - Delete student
app.delete('/students/:id', async (req, res) => {
    const student = await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted", student });
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
