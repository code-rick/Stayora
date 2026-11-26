const mongoose = require('mongoose')
const Home = require('../model/home')
const User = require('../model/user')
// const path = require('path');
// const rootDir = require('../util/path');

exports.getIndex = (req,res,next)=>{
  console.log("Session isLoggedIn:",req.isLoggedIn)
  Home.find().then((registeredHomes)=>{
    res.render('store/index',
      {
        registeredHomes,
        pageTitle:'Stayora Home',
        currentPage:'index',
        isLoggedin : req.isLoggedIn,
        user: req.session.user
      });
  }).catch((err)=>{
    console.log("Error while reading from database: ",err);
  })
};

exports.getHome = (req,res,next)=>{
  Home.find().then((registeredHomes)=>{
    res.render('store/home-list',
      {
        registeredHomes,
        pageTitle:'Homes',
        currentPage:'home',
        isLoggedin : req.isLoggedIn,
        user: req.session.user
      
      });
  }).catch((err)=>{
    console.log("Error while reading from database: ",err);
  })
};
//  exports.getHouseRules = [(req,res,next)=>{ 
//   if(!req.isLoggedIn && req.session.user.userType === 'guest') {
//     res.redirect('/login');
//   }
//   next();
// },
//   (req,res,next)=>{
//     const homeId = req.params.homeId;
//     const rulesFileName ='House Rules.pdf';
//     const filePath = path.join(rootDir, 'uploads','rules',rulesFileName);
//     res.download(filePath);
//  }]

exports.getBookings = (req,res,next)=>{
res.render('store/bookings',
  {
    pageTitle:'Bookings',
    currentPage:'bookings',
    isLoggedin : req.isLoggedIn,
    user: req.session.user
  });
};

exports.getFavouriteList = async (req,res,next)=>{
  const userId = new mongoose.Types.ObjectId(req.session.user._id);
  const user = await User.findById(userId).populate('favourites');
  res.render('store/favourite-list',
   {
    favouriteHomes: user.favourites,
    pageTitle:'My favourites',
    currentPage:'favourites',
    isLoggedin : req.isLoggedIn,
    user: req.session.user
    });
  }

exports.postAddFavourite = async(req,res,next)=>{
  const homeId = req.body.homeId;
  const userId = new mongoose.Types.ObjectId(req.session.user._id);
  const user = await User.findById(userId);
  if (!user.favourites.includes(homeId)){ 
    user.favourites.push(homeId);
    await user.save();
  }else{
    console.log("Home already in favourites");
  }
  res.redirect('/homes');
  
   
    
}
  

exports.postDeleteFavourite = async (req,res,next)=>{
  const homeId = req.params.homeId;
  console.log(typeof(homeId),homeId)
  const userId = new mongoose.Types.ObjectId(req.session.user._id);
  const user = await User.findById(userId);
  if (user.favourites.includes(homeId)){ 
    console.log(typeof(user.favourites[0]))
    user.favourites = user.favourites.filter(favHomeId => favHomeId.toString() !== homeId);
    await user.save();
  }
  res.redirect('/favourites');  
}


exports.getHomeDetails = (req,res,next)=>{
  const homeId = req.params.homeId;
  if (!mongoose.isObjectIdOrHexString(homeId)) {
    return res.status(404).render('404', {pageTitle:'Home Not Found'});
  }
  return Home.findById(homeId).then((home)=>{
    if(!home){
      return res.status(404).render('404', {pageTitle:'Home Not Found'});
    }else{res.render('store/home-detail',
      {
        home:home,
        pageTitle:'Home Details',
        currentPage:'home',
        isLoggedin : req.isLoggedIn,
        user: req.session.user
      });
    }
  }).catch(next);
};
