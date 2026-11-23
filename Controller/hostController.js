const Home = require('../model/home')
const fs = require('fs');
exports.getAddHome = (req,res,next)=>{
res.render('host/edit-home',
  {editing:false,
    pageTitle:'Add Home',
    currentPage:'addHome',
    isLoggedin : req.isLoggedIn,
    user: req.session.user
  });
};
exports.postAddHome=(req,res,next)=>{
  const {houseName,price,location,rating,description} = req.body;
  console.log(req.file)
  if(!req.file){
    console.log("No file uploaded");
    return res.status(422).send('No file uploaded');
  }
  const photo = req.file.path; // Get the path of the uploaded file
  const home = new Home ({
    houseName,
    price,
    location,
    rating,
    photo,
    description
  });
  home.save().then(()=>{
    console.log("House is successfully saved.");
  res.redirect('/host/host-home-list');
  }).catch((err)=>{
    console.log("Error while reading from database: ",err);
   })
  
};

exports.getHostHomes = (req,res,next)=>{
  Home.find().then((registeredHomes)=>{
    res.render('host/host-home-list',{
      registeredHomes,
      pageTitle:'Host Homes',
      currentPage:'hostHomes',
      isLoggedin : req.isLoggedIn,
      user: req.session.user
  });
  }).catch((err)=>{
    console.log("Error while reading from database: ",err);
  })
};

exports.getEditHome = (req,res,next)=>{
  const homeId = req.params.homeId;
  const editing = req.query.editing === 'true';
  Home.findById(homeId).then((home)=>{       
    ;       
    if(!home){
      console.log("Home not found");
      res.redirect('/host/host-home-list');
    }else{
      res.render('host/edit-home',
      {pageTitle:'Edit Home',
      currentPage:'hostHome',
      editing:editing,
      home:home,
      isLoggedin : req.isLoggedIn,
      user: req.session.user
      })
    }
  }).catch(err=>{
    console.log("Error while editing:",err)
  })
};
exports.postEditHome=(req,res,next)=>{
  const {homeId,houseName,price,location,rating,description} = req.body;
  Home.findById(homeId).then((home)=>{
  home.houseName = houseName;
  home.price = price;
  home.location = location;
  home.rating = rating;
  home.description = description;
  if(req.file){
    fs.unlink(home.photo, (err) => {
      if (err) {
        console.error('Error deleting old photo:', err);
      }
    });
    home.photo = req.file.path; // Update the photo path if a new file is uploaded
  }
  home.save().then(()=>{
    console.log("House is successfully updated.");
    res.redirect('/host/host-home-list') 
  }).catch((err)=>{
    console.log("Error while reading from database: ",err);
  })
}).catch((err)=>{
    console.log("Error while reading from database: ",err);
  })
};

exports.postDeleteHome=(req,res,next)=>{
  const homeId = req.params.homeId;
  console.log("Came delete home :",homeId);
  Home.findByIdAndDelete(homeId).then(()=>{
    console.log("House is successfully deleted.");
      res.redirect('/host/host-home-list');
  }).catch((err)=>{
    console.log("Error while reading from database: ",err);
  })
}
