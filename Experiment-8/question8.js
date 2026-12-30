//use studentDB

db.students.insertMany([
    {name: "Amit", age: 21, course: "BCA"},
    {name: "Rahul", age: 19, course: "BCA"},
    {name: "Priya", age: 22, course: "B.Tech"},
    {name: "Neha", age: 20, course: "BCA"},
    {name: "Rohan", age: 23, course: "B.Tech"}
])

db.students.find({age: {$gt: 20}})

db.students.updateOne(
    {name: "Amit"},
    {$set: {age: 24}}
)

db.students.deleteOne({name: "Rahul"})

db.students.find()