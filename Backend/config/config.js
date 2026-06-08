import config from "../utils/ENVconfig.js";
import mongoose from "mongoose";

config()

async function connect(){
    try{
        const url=process.env.MONGO_URL;
        if(!url)throw new Error("MONGO_URL is not defined")
        await mongoose.connect(url)
        console.log("connected to database")
    }catch(err){
        console.log(err)
    }
}
export default connect