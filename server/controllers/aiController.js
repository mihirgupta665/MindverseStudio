
import OpenAI from "openai";
import sql from "../configs/db.js";
import { clerkClient } from "@clerk/express";
import {v2 as cloudinary} from "cloudinary"
import fs from "fs"
import { CanvasFactory } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const AI = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});


export const generateArticle = async (req, res) => {
    try{
        const {userId} = req.auth();
        const { prompt, length } = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if(plan !== "premium" && free_usage >= 10){
            return res.json({success: false, message: "Limit reached. Upgrade to continue."})
        }

        const response = await AI.chat.completions.create({
            model: "gemini-3.5-flash-lite",
            messages: [
                {
                    role: "user",
                    content: prompt,    
                },
            ],
            temperature: 0.7,
            max_tokens: length*2,
        });

        const content = response.choices[0].message.content

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES
        (${userId}, ${prompt}, ${content}, 'article')`

        if(plan !== 'premium'){
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata:{
                    free_usage: free_usage + 1
                }
            })
        }

        res.json({success: true, content})


    }catch(error){
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}

export const generateBlogTitle = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { prompt } = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if (plan !== "premium" && free_usage >= 10) {
            return res.json({ success: false, message: "Limit reached. Upgrade to continue." })
        }

        const response = await AI.chat.completions.create({
            model: "gemini-3.5-flash-lite",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: 400,
        });

        const content = response.choices[0].message.content

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES
        (${userId}, ${prompt}, ${content}, 'blog-title')`

        if (plan !== 'premium') {
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1
                }
            })
        }

        res.json({ success: true, content })


    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

export const generateImage = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { prompt, publish } = req.body;
        const referenceImage = req.file;
        const plan = req.plan;

        if (typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({ success: false, message: "Please describe the image you want to create" })
        }
        if (prompt.trim().length > 2048) {
            return res.status(400).json({ success: false, message: "Please keep your image description under 2,048 characters" })
        }

        if (plan !== "premium") {
            return res.json({ success: false, message: "This Feature is only available for premium subscriptions" })
        }

        if (!process.env.CLOUDFLARE_ACCOUNT_ID || !process.env.CLOUDFLARE_API_TOKEN) {
            throw new Error("Cloudflare Workers AI credentials are missing from the server environment")
        }

        let cloudflareResponse
        if (referenceImage) {
            const decodedImage = await loadImage(referenceImage.buffer)
            const scale = Math.min(1, 512 / decodedImage.width, 512 / decodedImage.height)
            const width = Math.max(1, Math.round(decodedImage.width * scale))
            const height = Math.max(1, Math.round(decodedImage.height * scale))
            const resizedCanvas = createCanvas(width, height)
            const context = resizedCanvas.getContext("2d")
            context.drawImage(decodedImage, 0, 0, width, height)
            const modelImage = resizedCanvas.toBuffer("image/jpeg", 90)
            const modelInput = new FormData()
            modelInput.append("prompt", prompt.trim())
            modelInput.append(
                "input_image_0",
                new Blob([modelImage], { type: "image/jpeg" }),
                "reference.jpg"
            )

            cloudflareResponse = await fetch(
                `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`,
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
                    body: modelInput,
                }
            )
        } else {
            cloudflareResponse = await fetch(
                `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ prompt: prompt.trim() }),
                }
            )
        }
        const cloudflareData = await cloudflareResponse.json()
        const generatedImage = cloudflareData?.result?.image

        if (!cloudflareResponse.ok || !cloudflareData.success || !generatedImage) {
            const cloudflareMessage = cloudflareData?.errors?.[0]?.message
            throw new Error(cloudflareMessage || `Cloudflare image generation failed (${cloudflareResponse.status})`)
        }

        const base64Image = `data:image/jpeg;base64,${generatedImage}`

        const {secure_url} = await cloudinary.uploader.upload(base64Image) 

        await sql`INSERT INTO creations (user_id, prompt, content, type, publish) VALUES
        (${userId}, ${prompt.trim()}, ${secure_url}, 'image', ${publish === "true" || publish === true })`

        res.json({ success: true, content: secure_url })


    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

export const removeImageBackground = async (req, res) => {
    try {
        const { userId } = req.auth();
        const image = req.file;
        const plan = req.plan;

        if (plan !== "premium") {
            return res.json({ success: false, message: "This Feature is only available for premium subscriptions" })
        }

        const { secure_url } = await cloudinary.uploader.upload(image.path, {
            transformation: [
                {
                    effect: "background_removal",
                    background_removal: "remove_the_background"
                }
            ]
        })

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES
        (${userId}, 'Remove Background from Image', ${secure_url}, 'image')`

        res.json({ success: true, content: secure_url })


    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

export const removeImageObject = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { object } = req.body;
        const image  = req.file;
        const plan = req.plan;

        if (plan !== "premium") {
            return res.json({ success: false, message: "This Feature is only available for premium subscriptions" })
        }

        const { public_id } = await cloudinary.uploader.upload(image.path)

        const imageUrl = cloudinary.url(public_id, {
            transformation: [{effect: `gen_remove:${object}`}],
            resource_type: "image" 
        })

        const prompt = `Remove ${object} from Image`

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES
        (${userId}, ${prompt}, ${imageUrl}, 'image')`

        res.json({ success: true, content: imageUrl })


    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

export const resumeReview = async (req, res) => {
    try {
        const { userId } = req.auth();
        const resume = req.file;
        const plan = req.plan;

        if (plan !== "premium") {
            return res.json({ success: false, message: "This Feature is only available for premium subscriptions" })
        }

        if(resume.size > 5 * 1024 * 1024){
            return res.json({success: false, message: "Resume file size exceeds maximum allowed size (5MB)."})
        }

        const dataBuffer = fs.readFileSync(resume.path);

        const parser = new PDFParse({ data: dataBuffer, CanvasFactory });
        const pdfData = await parser.getText();

        const resumeText = pdfData.text;

        await parser.destroy();

        const prompt = `Review the following resume and provide constructive
            feedback on its strengths, weaknesses, and areas for improvement.
            Resume Content:\n\n${resumeText}`

        const response = await AI.chat.completions.create({
            model: "gemini-3.5-flash-lite",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: 1200,
        });

        const content = response.choices[0].message.content

        await sql`INSERT INTO creations (user_id, prompt, content, type) VALUES
        (${userId}, 'Review the uploaded resume', ${content}, 'resume-review')`

        res.json({ success: true, content })


    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

