const express = require('express');
const app = express();
const fs = require('node:fs');
const { resolve } = require('node:path');
const port = 3000;

app.use(express.json());

// 1 : add user
app.post("/user", (req, res, next) => {
    let users = "", match;
    const { email } = req.body;
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        users = JSON.parse(users);
        match = users.find((user) => {
            return user.email === email;
        })
        if (match) {
            return res.status(409).json({ message: "email already exists", email: email });
        }
        req.body.id = Date.now();
        users.push(req.body);
        const write = fs.createWriteStream(resolve("./users.json"));
        write.write(JSON.stringify(users))
        return res.status(200).json({ message: "user added successfully" });
    })
})

// 2 : update user
app.patch("/user/:id", (req, res, next) => {
    let users = "", match;
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        users = JSON.parse(users);
        match = users.find((user) => {
            return user.id == req.params.id
        })
        if (!match) {
            return res.status(404).json({message: "id not found"})
        }
        for (let key in req.body) {
            match[key] = req.body[key]
        }
        const write = fs.createWriteStream(resolve("./users.json"));
        write.write(JSON.stringify(users));
        return res.status(200).json({message:"user updated successfully ", user:match})
    })
})

// 3 : delete user
app.delete("/user{/:id}", (req, res, next) => {
    let users = "", match;
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        users = JSON.parse(users);
        match = users.find((user) => {
            return user.id == req.params.id || user.id == req.body?.id
        })
        if (!match) {
            return res.status(404).json({message: "id not found"})
        }
        const usersSet = new Set(users)
        usersSet.delete(match);
        const usersArr = []
        usersSet.forEach((ele) => {
            usersArr.push(ele);
        })
        const write = fs.createWriteStream(resolve("./users.json"));
        write.write(JSON.stringify(usersArr));
        return res.status(200).json({message:"user deleted successfully ", user:match})
    })
})

// 4 : get user by name
app.get("/user/getByName", (req, res, next) => {
    let users = "", match;
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        users = JSON.parse(users);
        match = users.find((user) => {
            return user.name == req.query.name
        })
        if (!match) {
            return res.status(404).json({message: "user not found"})
        }
        return res.status(200).json({message:"user found ", users:match})
    })
})

// 5 : get all users
app.get("/user", (req, res, next) => {
    let users = "";
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        return res.status(200).json({message:"found users ", users: JSON.parse(users)})
    })
})

// 6 : filter users by minAge
app.get("/user/filter", (req, res, next) => {
    let users = "", match;
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        users = JSON.parse(users);
        match = users.filter((user) => {
            return user.age > req.query.minAge
        })
        if (!match.length) {
            return res.status(404).json({ message: "users not found" })
        }
        return res.status(200).json({ message: "user found ", users: match })
    })
})

// 7 : get user by id
app.get("/user/:id", (req, res, next) => {
    let users = "", match;
    const readStream = fs.createReadStream(resolve("./users.json"));
    readStream.on("data", (chunk) => {
        users += chunk
    })
    readStream.on("end", () => {
        users = JSON.parse(users);
        match = users.find((user) => {
            return user.id == req.params.id
        })
        if (!match) {
            return res.status(404).json({ message: "user not found" })
        }
        return res.status(200).json({ message: "user found ", user: match })
    })
})


app.all("/{*dummy}", (req, res, next) => {
    res.status(404).json({message:"invalid routing"})
})

app.listen(port, () => {
    console.log(`server is running on port ::: ${port}`)
})

// ------------------------------------------ essay questions ----------------------------------------------
/*
1- event loop helps nodejs to handle async operations as it divides operations into 3 categories 
        timerOperations, longRunningOperations, osOperations
    as    setTimeOut   ,  fs                  , server
    event loop follows theses steps in execution:
    1- check if setTimeOut or setTimeInterval is ready to execute
    2- check if longRunningOperations or osOperations is ready to execute
    3- break
    4- immediate
    5- listen to any close event 
    6- process.nextTick()

2- libuv is a C library used by Node.js to provide asynchronous, non-blocking execution
    its rule is to provide nodejs another 4 thread so that node js is still single thread but act as multi thread 

3- by using libuv library and event loop

4- call Stack: executes JavaScript code synchronously
    event queue: stores callbacks of completed asynchronous operations waiting to be executed.
    event loop: continuously checks if the call stack is empty and moves callbacks from the queues to the call stack.

5- it is group of threads provided by libuv to handle async operations 
    , size can be changed by this command: UV_THREADPOOL_SIZE = 8 node app.js 

6- by using libuv library that provide more threads and event loop

*/