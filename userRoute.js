import express from "express";
import { bookVisit, cancelBooking, createUser, getAllBookings, toFav, getAllFavorites } from "../controllers/userCntrl.js";
import jwtCheck from "../config/auth0Config.js";

const router = express.Router();

// Tạm thời bỏ jwtCheck để test
router.post("/register", createUser);
router.post("/bookVisit/:id", bookVisit);
router.post("/allBookings", getAllBookings);
router.post("/removeBooking/:id", cancelBooking);
router.post("/toFav/:rid", toFav);
router.post("/allFav/", getAllFavorites);
export { router as userRoute };
