import express from "express";
import { generateArticle, generateBlogTitle, generateImage } from "../controllers/aiController.js";
import { auth } from "../middlewares/auth.js";
import { upload } from "../configs/multer.js";


const aiRouter = express.Router()

aiRouter.post("/generate-article", auth, generateArticle)
aiRouter.post("/generate-blog-title", auth, generateBlogTitle)
aiRouter.post("/generate-image", auth, generateImage)
aiRouter.post("/remove-image-background", upload.single("image"), auth, generateImage)

export default aiRouter 