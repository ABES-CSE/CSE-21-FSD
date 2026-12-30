const EventEmitter=require("events");
class Button extends EventEmitter{
    click(){
        console.log("\ call button click event");
        this.emit("click");
    }

    mouseover(){
        console.log("\n call button mouseover event");
        this.emit("mouseover");
    }
    on(eventName,callback){

    }
}
const button=new Button();
button.on("click", ()=>{
    
})