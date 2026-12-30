
const fs = require('fs');

// CREATE
fs.writeFile('demo.txt', 'Hello Node.js', (err) => {
    if (err) throw err;
    console.log("File created");

    // READ
    fs.readFile('demo.txt', 'utf8', (err, data) => {
        if (err) throw err;
        console.log("Content:", data);

        // UPDATE
        fs.appendFile('demo.txt', ' - Welcome!', (err) => {
            if (err) throw err;
            console.log("File updated");

            // READ UPDATED CONTENT
            fs.readFile('demo.txt', 'utf8', (err, data) => {
                if (err) throw err;
                console.log("Updated content:", data);

                // DELETE
                fs.unlink('demo.txt', (err) => {
                    if (err) throw err;
                    console.log("File deleted");
                });
            });
        });
    });
});
