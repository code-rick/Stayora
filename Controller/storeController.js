const mongoose = require('mongoose')
const Home = require('../model/home')
const User = require('../model/user')
const Booking = require('../model/booking');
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


  
exports.postCheckAvailability = async (req, res, next) => {

  try {

    // STEP 1: Get data submitted from EJS form

    const { homeId, checkInDate, checkOutDate, guests } = req.body;
    console.log('Received data:', { homeId, checkInDate, checkOutDate, guests });


    // STEP 2: Validate property ID

    if (!mongoose.isObjectIdOrHexString(homeId)) {
      return res.status(400).send('Invalid property ID');
    }


    // STEP 3: Validate guests

    const numberOfGuests = Number(guests);

    if (
      !Number.isInteger(numberOfGuests) ||
      numberOfGuests < 1
    ) {
      return res.status(400).send('Invalid number of guests');
    }


    // STEP 4: Find property in MongoDB

    const home = await Home.findById(homeId);

    if (!home) {
      return res.status(404).send('Property not found');
    }


    // STEP 5: Validate date format

    const isValidDate = (date) => {
      if (typeof date !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
      }

      const parsedDate = new Date(`${date}T00:00:00.000Z`);

      return !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
    };

    if (!isValidDate(checkInDate) || !isValidDate(checkOutDate)) {
      return res.status(400).send('Please enter valid dates');
    }


    // STEP 6: Convert dates into Date objects

    const startDate = new Date(`${checkInDate}T00:00:00.000Z`);

    const endDate = new Date(`${checkOutDate}T00:00:00.000Z`);


    // STEP 7: Check whether dates are valid

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (startDate < today) {
      return res.status(400).send('Check-in cannot be in the past');
    }

    if (endDate <= startDate) {
      return res.status(400).send('Check-out must be after check-in');
    }


    // STEP 8: Calculate number of nights

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const nights = (endDate - startDate) / millisecondsPerDay;


    // STEP 9: Calculate total price

    const Price = nights * home.price ;
    const totalPrice =  Price + Price * 0.1 ; // Adding 10% service fee


    // STEP 10: Check existing bookings

    const existingBooking = await Booking.findOne({
      homeId: homeId,

      status: 'confirmed',

      checkInDate: { $lt: endDate },

      checkOutDate: { $gt: startDate }

    });


    // STEP 11: Determine availability

    const isAvailable = !existingBooking;


    // STEP 12: Display result

    res.render('store/reserve', {

      home,

      checkInDate,

      checkOutDate,

      guests: numberOfGuests,

      nights,

      totalPrice,

      isAvailable,

      pageTitle: 'Booking Availability',

      currentPage: 'bookings',

      isLoggedin: req.isLoggedIn,

      user: req.session.user

    });

  } catch (error) {

    next(error);

  }

};


exports.postBookNow = async (req, res, next) => {
  try {
    // 1. Check whether the guest is logged in
    if (!req.isLoggedIn || !req.session.user) {
      return res.redirect('/login');
    }

    // 2. Get data submitted through the form
    const { homeId, checkInDate, checkOutDate, guests } = req.body;

    const userId = req.session.user._id;

    // 3. Validate property ID
    if (!mongoose.isObjectIdOrHexString(homeId)) {
      return res.status(400).send('Invalid property ID');
    }

    // 4. Validate dates
    const isValidDate = (date) => {
      if (
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
      ) {
        return false;
      }

      const parsed = new Date(`${date}T00:00:00.000Z`);

      return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
    };

    if (!isValidDate(checkInDate) || !isValidDate(checkOutDate)) {
      return res.status(400).send('Invalid date');
    }

    const startDate = new Date(`${checkInDate}T00:00:00.000Z`);
    const endDate = new Date(`${checkOutDate}T00:00:00.000Z`);

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (startDate < today || endDate <= startDate) {
      return res.status(400).send('Please select valid booking dates');
    }

    // 5. Validate number of guests
    const guestCount = Number(guests);

    if (
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 20
    ) {
      return res.status(400).send('Invalid number of guests');
    }

    // 6. Find the property
    const home = await Home.findById(homeId);

    if (!home) {
      return res.status(404).send('Property not found');
    }

    // 7. Calculate nights and total price on the server
    const nights = Math.round(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const totalPrice = nights * Number(home.price);

    if (!Number.isFinite(totalPrice) || totalPrice < 0) {
      return res.status(400).send('Invalid property price');
    }

    // 8. Check overlapping confirmed bookings again
    const existingBooking = await Booking.findOne({
      homeId: homeId,
      status: 'confirmed',
      checkInDate: { $lt: endDate },
      checkOutDate: { $gt: startDate }
    });

    if (existingBooking) {
      return res.status(409).send(
        'Sorry, this property is already booked for these dates.'
      );
    }

    // 9. Create a new confirmed booking
    const booking = new Booking({
      homeId: homeId,
      guestId: userId,
      checkInDate: startDate,
      checkOutDate: endDate,
      guestCount: guestCount,
      totalPrice: totalPrice,
      status: 'confirmed'
    });

    await booking.save();

    // 10. Show booking confirmation
    return res.render('store/reserve', {
      home,
      checkInDate,
      checkOutDate,
      guests: guestCount,
      nights,
      totalPrice,
      isAvailable: true,
      bookingConfirmed: true,
      booking,
      pageTitle: 'Booking Confirmed',
      currentPage: 'bookings',
      isLoggedin: req.isLoggedIn,
      user: req.session.user
    });

  } catch (error) {
    next(error);
  }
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
