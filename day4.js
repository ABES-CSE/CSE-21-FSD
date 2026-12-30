//create one promises that will display username and password
//using resolve and if data will be rejected 
// new Promises((resolve,reject))=>{
//     setTimeout(()=>{
//         if(!err){
//             resolve("user:CSE21,password:123");
//         }else{
//             reject("ERROR...:data fail");
//         }
//     })
// }


async function test(){
    console.log("1");
    await console.log("2");
    console.log("3");
    console.log("4");
}

console.log(test());