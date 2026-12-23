import multer from "multer";

const storage = multer.diskStorage({});

export const upload = multer({storage})

export const uploadGenerationImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
        const supportedTypes = ["image/jpeg", "image/png", "image/webp"]
        if (!supportedTypes.includes(file.mimetype)) {
            return callback(new Error("Please upload a JPG, PNG, or WebP image"))
        }
        callback(null, true)
    },
})




