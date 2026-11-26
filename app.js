//Core Modules
const path = require('path')
//External Modules
const express = require("express");
const mongoose = require('mongoose');
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const multer = require('multer');
//Local Modules
// const DB_PATH = "mongodb+srv://root:860451H@haseeb.29xlrzj.mongodb.net/airbnb"
const storeRouter = require('./Routes/storeRouter');
const {hostRouter} = require('./Routes/hostRouter');
const authRouter = require('./Routes/authRouter');
const rootDir = require('./utils/pathUtil')
const errorController = require('./Controller/error');
const { configs } =  require('./config/config.js')



     
const app = express();
app.set('view engine','ejs');
app.set('views','views');

const store = new MongoDBStore({
  uri: configs.dbPath,
  collection: 'sessions'
});
store.on('error', (err) => {
  console.error('Session store error:', err);
});

const randomString = (length)=>{
      const characters = 'abcdefghijklmnopqrstuvwxyz';
      let result = '';
      for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters.charAt(randomIndex);
      }
      return result;
    }
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, randomString(10) + '-' + file.originalname);
  }
});
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/jpg') {
    cb(null, true);
  } else {
    cb( null,false);
  }
};

const multerOptions = {
  storage,
  fileFilter
};


app.use(express.urlencoded());
app.use(multer(multerOptions).single('photo')); // Use multer middleware to handle file uploads
app.use(['/uploads','/host/uploads','/homes/uploads'], express.static(path.join(rootDir, 'uploads')));
app.use(express.static(path.join(rootDir,'public')));

app.use(session({
  secret: 'Haseeb',
  resave: false,
  saveUninitialized: true,
  store: store
}));

app.use((((req,res,next)=>{
  req.isLoggedIn = req.session.isLoggedIn;
  // req.userType = req.session.user.userType;
  next();
})))
app.use(["/favourites","/bookings"],(req,res,next)=>{
  if(req.isLoggedIn){
    if(req.session.user.userType === 'guest'){
    next();
    }else{
      res.redirect('/host/host-home-list');
    }
  }else{
    res.redirect('/login');
  }
})
app.use( "/host",(req,res,next)=>{
  if(req.isLoggedIn){
    if(req.session.user.userType === 'host'){
    next();
    }else{
      res.redirect('/homes');
    }
  }else{
    res.redirect('/login');
  }
})

app.use(storeRouter);
app.use(authRouter);
app.use("/host",hostRouter);
app.use(errorController.pageNotFound);


// const PORT = 3001;
// mongoose.connect(DB_PATH).then(()=>{
//     console.log("Connected to mongodb.")
//     app.listen(PORT,()=>{
//     console.log(`Server is running on address http://localhost:${PORT}`)
// })
// }).catch((err)=>{
//   console.log("Error while connecting to mongodb:",err)
// })
module.exports = app
