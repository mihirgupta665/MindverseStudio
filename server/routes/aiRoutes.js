import express from "express";
import { generateArticle, generateBlogTitle, generateImage, removeImageBackground,
     removeImageObject, resumeReview } from "../controllers/aiController.js";
import { auth } from "../middlewares/auth.js";
import { upload, uploadGenerationImage } from "../configs/multer.js";


const aiRouter = express.Router()

const parseGenerationImage = (req, res, next) => {
    uploadGenerationImage.single("image")(req, res, (error) => {
        if (error) {
            const message = error.code === "LIMIT_FILE_SIZE"
                ? "Choose an image smaller than 10 MB"
                : error.message
            return res.status(400).json({ success: false, message })
        }
        next()
    })
}

aiRouter.post("/generate-article", auth, generateArticle)
aiRouter.post("/generate-blog-title", auth, generateBlogTitle)
aiRouter.post("/generate-image", auth, parseGenerationImage, generateImage)
aiRouter.post("/remove-image-background", upload.single("image"), auth, removeImageBackground)
aiRouter.post("/remove-image-object", upload.single("image"), auth, removeImageObject)
aiRouter.post("/resume-review", upload.single("resume"), auth, resumeReview)

export default aiRouter
