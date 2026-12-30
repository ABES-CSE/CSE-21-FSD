
const express = require('express');

const app = express();

app.use(express.json());

let students = [
    { id: 1, name: "Rahul" },
    { id: 2, name: "Amit" }
];

// GET
app.get('/students', (req, res) => {
    res.json(students);
});

// POST
app.post('/students', (req, res) => {
    const student = req.body;
    students.push(student);
    res.send("Student added successfully");
});

// PUT
app.put('/students/:id', (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).send("Student not found");
    }

    student.name = req.body.name;
    res.send("Student updated successfully");
});

// DELETE
app.delete('/students/:id', (req, res) => {
    const id = Number(req.params.id);

    students = students.filter(s => s.id !== id);

    res.send("Student deleted successfully");
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
