const express = require("express");
const axios = require("axios");
const { fibonacci, isPrime, lcm, hcf } = require("../utils/math");

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const body = req.body;
        const key = Object.keys(body)[0];

        if (!key)
            return res.status(400).json({
                is_success: false,
                official_email: process.env.EMAIL,
                error: "Invalid input"
            });

        let result;

        switch (key) {

            case "fibonacci":
                result = fibonacci(body[key]);
                break;

            case "prime":
                result = body[key].filter(isPrime);
                break;

            case "lcm":
                result = lcm(body[key]);
                break;

            case "hcf":
                result = hcf(body[key]);
                break;

            case "AI":
                const response = await axios.post(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_KEY}`,
                    {
                        contents: [{ parts: [{ text: body[key] }] }]
                    }
                );
                result =
                    response.data.candidates[0].content.parts[0].text
                        .split(" ")[0]; // single word
                break;

            default:
                return res.status(400).json({
                    is_success: false,
                    official_email: process.env.EMAIL,
                    error: "Unsupported key"
                });
        }

        res.status(200).json({
            is_success: true,
            official_email: process.env.EMAIL,
            data: result
        });

    } catch (e) {
        res.status(500).json({
            is_success: false,
            official_email: process.env.EMAIL,
            error: "Processing failed"
        });
    }
});

module.exports = router;
