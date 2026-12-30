const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const filePath = path.join(__dirname, "requests.json");

app.use(express.json());
app.use(express.static("public"));

function getRequests() {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, "[]");
    }
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function saveRequests(requests) {
    fs.writeFileSync(filePath, JSON.stringify(requests, null, 2));
}

// GET all requests
app.get("/api/requests", (req, res) => {
    res.json(getRequests());
});

// GET one request
app.get("/api/requests/:id", (req, res) => {
    const requests = getRequests();
    const request = requests.find(r => r.id == req.params.id);

    if (!request) {
        return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
});

// POST new request
app.post("/api/requests", (req, res) => {
    const requests = getRequests();

    const newRequest = {
        id: Date.now(),
        name: req.body.name,
        email: req.body.email,
        category: req.body.category,
        description: req.body.description,
        priority: req.body.priority
    };

    requests.push(newRequest);
    saveRequests(requests);

    res.status(201).json(newRequest);
});

// PUT update request
app.put("/api/requests/:id", (req, res) => {
    const requests = getRequests();
    const index = requests.findIndex(r => r.id == req.params.id);

    if (index === -1) {
        return res.status(404).json({ message: "Request not found" });
    }

    requests[index] = {
        ...requests[index],
        name: req.body.name,
        email: req.body.email,
        category: req.body.category,
        description: req.body.description,
        priority: req.body.priority
    };

    saveRequests(requests);
    res.json(requests[index]);
});

// DELETE request
app.delete("/api/requests/:id", (req, res) => {
    const requests = getRequests();
    const newRequests = requests.filter(r => r.id != req.params.id);

    if (newRequests.length === requests.length) {
        return res.status(404).json({ message: "Request not found" });
    }

    saveRequests(newRequests);
    res.json({ message: "Request deleted" });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
