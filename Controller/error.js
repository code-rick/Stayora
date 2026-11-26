exports.pageNotFound = (req,res,next)=>{
res.status(404).render('404',
  {
    pageTitle:'Stayora | Page Not Found',
    isLoggedin: req.session.isLoggedIn, 
    user: req.session.user
  });
};