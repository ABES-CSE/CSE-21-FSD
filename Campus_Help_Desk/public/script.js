const form = document.getElementById("requestForm");
const list = document.getElementById("requestList");

async function loadRequests() {
    const response = await fetch("/api/requests");
    const requests = await response.json();

    list.innerHTML = "";

    if (requests.length === 0) {
        list.innerHTML = "<p>No requests submitted yet.</p>";
        return;
    }

    requests.forEach(request => {
        const div = document.createElement("div");
        div.className = "request " + request.priority.toLowerCase();

        div.innerHTML = `
            <h3>${request.category} - ${request.priority} Priority</h3>
            <p><b>Name:</b> ${request.name}</p>
            <p><b>Email:</b> ${request.email}</p>
            <p><b>Description:</b> ${request.description}</p>
            <button onclick="editRequest(${request.id})">Update</button>
            <button onclick="deleteRequest(${request.id})">Delete</button>
        `;

        list.appendChild(div);
    });
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("requestId").value;

    const data = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        category: document.getElementById("category").value,
        description: document.getElementById("description").value,
        priority: document.getElementById("priority").value
    };

    if (id === "") {
        await fetch("/api/requests", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    } else {
        await fetch("/api/requests/" + id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    }

    form.reset();
    document.getElementById("requestId").value = "";
    document.getElementById("cancelBtn").style.display = "none";

    loadRequests();
});

async function editRequest(id) {
    const response = await fetch("/api/requests/" + id);
    const request = await response.json();

    document.getElementById("requestId").value = request.id;
    document.getElementById("name").value = request.name;
    document.getElementById("email").value = request.email;
    document.getElementById("category").value = request.category;
    document.getElementById("description").value = request.description;
    document.getElementById("priority").value = request.priority;

    document.getElementById("cancelBtn").style.display = "inline-block";
    window.scrollTo(0, 0);
}

async function deleteRequest(id) {
    if (!confirm("Delete this request?")) return;

    await fetch("/api/requests/" + id, {
        method: "DELETE"
    });

    loadRequests();
}

function cancelEdit() {
    form.reset();
    document.getElementById("requestId").value = "";
    document.getElementById("cancelBtn").style.display = "none";
}

loadRequests();
