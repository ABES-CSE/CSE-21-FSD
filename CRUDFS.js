import fs from 'fs';
const fileName="student.txt"
async function createFile(){
    try{
        await fs.writeFile(fileName,"name:Whatever\n Email: Whatsoever")
        console.log("file created....");
    }
    catch {
        console.log("ERROR: ", error.message);
    }
}

async function readFile(){
    try{
        await fs.readFile()
    }
    catch(err){
        
    }
}