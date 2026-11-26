const app = require('./app')
const { configs } =  require('./config/config.js')
const {connectDB} = require("./config/db.js") ;

const startServer = async()=>{
  await connectDB();
  const port = configs.port
  app.listen(port,()=>{
    console.log(`Server is running on address http://localhost:${port}`)

  })
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exitCode = 1;
});