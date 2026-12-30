
const EventEmitter = require('events');

const event = new EventEmitter();

// Create listeners
event.on('greet', () => {
    console.log("Hello! Welcome to Node.js");
});

event.on('exit', () => {
    console.log("Goodbye! Exiting...");
});

// Trigger events
event.emit('greet');
event.emit('exit');
