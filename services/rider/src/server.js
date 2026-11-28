const express = require("express");
const cors = require("cors");
const {connectDB} = require("./config/db");
const app = express();
app.use(cors());
app.use(express.json());
app.get("/health" , (req , res)=>{
    res.json({
        service : "user-order-service",
        status : "OK"
    })
})

const PORT = process.env.PORT || 5003;

const startServer = async ()=>{
    try{
        await connectDB();

        app.listen(PORT , ()=>{
            console.log(`User Order Service running on port ${PORT}` );
            
        })
    }
    catch(error){
        console.error("Failed to start service:", error.message);
        process.exit(1)
    }
}

startServer()