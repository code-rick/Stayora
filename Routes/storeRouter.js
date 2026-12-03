const express = require("express");
const storeRouter = express.Router();
const storeController = require('../Controller/storeController');

storeRouter.get("/",storeController.getIndex);
storeRouter.get("/homes",storeController.getHome);
storeRouter.get("/bookings",storeController.getBookings);
storeRouter.get("/favourites",storeController.getFavouriteList);
storeRouter.get("/homes/:homeId",storeController.getHomeDetails);
storeRouter.post("/favourites",storeController.postAddFavourite);
storeRouter.post("/delete-favourite/:homeId",storeController.postDeleteFavourite);
storeRouter.post("/bookings/check-availability",storeController.postCheckAvailability);
storeRouter.post("/bookings/book-now", storeController.postBookNow);
// storeRouter.get("/rules/:homeId",storeController.getHouseRules);





module.exports = storeRouter;