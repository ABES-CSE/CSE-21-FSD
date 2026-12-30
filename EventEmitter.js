const EventEmitter = require('events');

class MyEmitter extends EventEmitter {}

const myEmitter = new MyEmitter();

myEmitter.on('greet', (name) => {
  console.log(`Hello, ${name}! Welcome.`);
});

myEmitter.on('exit', () => {
  console.log("Goodbye! Exiting application.");
});

myEmitter.emit('greet', 'Alice');
myEmitter.emit('exit');