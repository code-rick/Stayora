const { check, validationResult } = require('express-validator');
const User = require('../model/user');
const bcrypt = require('bcryptjs');

exports.getLogin = (req,res,next)=>{
res.render('auth/login',
  {
    pageTitle:'Login',
    currentPage:'login',
    isLoggedin : false,
    errorMessages: [],
    oldInput: {email:''},
    user: {}
  });
};
exports.postLogin =async (req,res,next)=>{
 const {email, password} = req.body;
 const user = await User.findOne({email});
 
  if (!user){
    return res.status(422).render('auth/login',{
      pageTitle:'Login',
      currentPage:'login',
      isLoggedin : false,
      errorMessages: ['Invalid email or password.'],
      oldInput: {email}
    });
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch){
    return res.status(422).render('auth/login',{
      pageTitle:'Login',
      currentPage:'login',
      isLoggedin : false,
      errorMessages: ['Invalid email or password.'],
      oldInput: {email}
    });
  }
    req.session.isLoggedIn = true;
    req.session.user = {
      _id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      userType: user.userType
    }

    req.session.save((err) => {
    if (err) return next(err);
    res.redirect('/');
});
};
exports.postLogout = (req,res,next)=>{
   req.session.destroy(()=>{
    res.redirect('/login')
    })
  
};
exports.getSignUp = (req,res,next)=>{
  console.log("Sign Up page requested");
   res.render('auth/signup',
    {
      pageTitle:'Sign Up',
      currentPage:'signup',
      isLoggedin : false,
      user: {},
      errorMessages: [],
      oldInput: {
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        userType: 'guest',
        terms: false
      } 
  }); 
};
exports.postSignUp = [

  check('firstName')
  .notEmpty()
  .withMessage('First Name is required')
  .trim()
  .isLength({min:2})
  .withMessage('First Name must be at least 2 characters long')
  .matches(/^[A-Za-z\s]+$/)
  .withMessage('First Name can only contain letters and spaces'),

  check('lastName')
  .matches(/^[A-Za-z\s]*$/)
  .withMessage('Last Name can only contain letters and spaces'),

  check('email')
  .isEmail()
  .withMessage('Please enter a valid email')
  .normalizeEmail(),

  check('password')
  .isLength({min:8})
  .withMessage('Password must be at least 8 characters long')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[a-z]/)
  .withMessage('Password must contain at least one lowercase letter')
  .matches(/[0-9]/)
  .withMessage('Password must contain at least one number')
  .matches(/[\W_]/)
  .withMessage('Password must contain at least one special character')
  .trim(),

  check('confirmPassword')
  .trim()
  .custom((value, {req}) => {
    if (value !== req.body.password) {
      throw new Error('Passwords do not match');
    }
    return true;
  }),
  
  check('userType')
  .notEmpty()
  .withMessage('User Type is required')
  .isIn(['guest', 'host'])
  .withMessage('Invalid User Type'),
  
  check('terms')
  .equals('on')
  .withMessage('You must accept the terms and conditions'),

  (req,res,next)=>{
    console.log("Sign Up form submitted");
    const {firstName, lastName, email, password, confirmPassword, userType, terms} = req.body;

    const errors = validationResult(req);
     if (!errors.isEmpty()) {
      return res.status(422).render('auth/signup', {
      pageTitle: 'Sign Up',
      currentPage: 'signup',
      isLoggedin: false,
      user: {},
      errorMessages: errors.array().map(error => error.msg),
      oldInput: { 
        firstName, 
        lastName, 
        email, 
        password, 
        confirmPassword, 
        userType, 
        terms }
    });
    }  
    
    bcrypt.hash(password, 12).then((hashedPassword)=>{
    const user = new User({firstName, lastName, email, password: hashedPassword, userType});
    return user.save();
    })
    .then(()=>{
      console.log("User is successfully saved.");
      res.redirect('/login');
    }).catch((err)=>{
      return res.status(422).render('auth/signup', {
      pageTitle: 'Sign Up',
      currentPage: 'signup',
      isLoggedin: false,
      user: {},
      errorMessages: [err.message],
      oldInput: { 
       firstName, 
        lastName, 
        email, 
        userType, 
         }   
      })
    })

  }
  
];