const http=require('http');
const server=http.createServer((req,res)=>{
    res.writeHead(200, {"Content-Type": "text/html"});
    // res.write('Hello World');
    res.write("<h1>Welcome to my Server</h1>")
    res.end();
});
server.listen(8000,()=>{
    console.log("server is running on port 8000");
})