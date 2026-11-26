const mongoose = require('mongoose');
const { configs } = require('./config');

const connectDB = async () => {
  try{
    mongoose.connection.on("connected",()=>{
        console.log("Successfylly connected to database")
      })

      mongoose.connection.on("error",(err)=>{
        console.log("Error while connecting to database",err)
      })
    await mongoose.connect(configs.dbPath);

      
  }catch(err) {
    console.log("Failed while connecting to database",err)
    process.exit(1)
  }
  
};

module.exports = { connectDB };