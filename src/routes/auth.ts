import { Router } from "express";
import { signup, signin, getProfile, onramp} from "../controller/auth";
import  { auth } from "../middleware/auth";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.get("/profile", auth, getProfile);
router.post("/onramp", auth, onramp);

export default router;