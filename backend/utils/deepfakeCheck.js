import axios from "axios"
import FormData from "form-data"
import fs from "fs"
import path from "path"

/**
 * Checks whether a given media file is a deepfake or AI-generated using Sightengine API.
 * @param {Object} file - The multer file object (has .path, .mimetype)
 * @returns {Promise<{isBlocked: boolean, reason: string|null, score: number}>}
 */
const checkDeepfake = async (file) => {
    // Resolve path properly (handles Windows backslashes)
    const filePath = path.resolve(file.path)

    console.log("=== MEDIA CHECK START ===")
    console.log("File path:", filePath)
    console.log("File exists:", fs.existsSync(filePath))
    
    if (!fs.existsSync(filePath)) {
        console.error("Media check: file not found at path:", filePath)
        throw new Error("Media file not found for check")
    }

    const formData = new FormData()
    formData.append("media", fs.createReadStream(filePath))
    formData.append("models", "deepfake,genai,gore,violence")
    formData.append("api_user", process.env.SIGHTENGINE_API_USER)
    formData.append("api_secret", process.env.SIGHTENGINE_API_SECRET)

    let response
    try {
        response = await axios.post(
            "https://api.sightengine.com/1.0/check.json",
            formData,
            { headers: formData.getHeaders() }
        )
    } catch (error) {
        console.error("=== SIGHTENGINE API ERROR ===")
        console.error("Status:", error?.response?.status)
        console.error("Data:", JSON.stringify(error?.response?.data))
        console.error("Message:", error.message)
        throw new Error(`Media check API request failed: ${error?.response?.data?.error?.message || error.message}`)
    }

    const data = response.data
    console.log("=== SIGHTENGINE RESPONSE ===")
    console.log(JSON.stringify(data, null, 2))

    const deepfakeScore = data?.deepfake?.score ?? 0
    const genaiScore = data?.type?.ai_generated ?? 0
    const goreScore = data?.gore?.prob ?? 0
    const violenceScore = data?.violence?.prob ?? 0

    let isBlocked = false
    let reason = null
    let finalScore = 0

    if (deepfakeScore >= 0.6) {
        isBlocked = true
        reason = "Deepfake"
        finalScore = deepfakeScore
    } else if (genaiScore >= 0.6) {
        isBlocked = true
        reason = "AI-generated image"
        finalScore = genaiScore
    } else if (goreScore >= 0.6) {
        isBlocked = true
        reason = "Gore/Graphic imagery"
        finalScore = goreScore
    } else if (violenceScore >= 0.6) {
        isBlocked = true
        reason = "Violent imagery"
        finalScore = violenceScore
    }

    console.log(`Scores -> Deepfake: ${deepfakeScore}, GenAI: ${genaiScore}, Gore: ${goreScore}, Violence: ${violenceScore}`)
    console.log(`isBlocked: ${isBlocked}, reason: ${reason}`)
    console.log("=== MEDIA CHECK END ===")

    return { isBlocked, reason, score: finalScore }
}

export default checkDeepfake
