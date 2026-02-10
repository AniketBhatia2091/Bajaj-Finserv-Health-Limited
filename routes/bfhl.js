const express = require("express");
const axios = require("axios");
const { fibonacci, isPrime, lcm, hcf } = require("../utils/math");

const router = express.Router();

/* ── Helpers ─────────────────────────────────────────── */

const error400 = (res, msg) =>
    res.status(400).json({
        is_success: false,
        official_email: process.env.EMAIL,
        error: msg
    });

const isPositiveInt = (v) => Number.isInteger(v) && v >= 0;
const isNonEmptyArrayOfInts = (v) =>
    Array.isArray(v) && v.length > 0 && v.every((x) => Number.isInteger(x));
const isNonEmptyArrayOfPositiveInts = (v) =>
    Array.isArray(v) && v.length > 0 && v.every((x) => Number.isInteger(x) && x > 0);

/* ── GET /bfhl ───────────────────────────────────────── */

router.get("/", (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: process.env.EMAIL,
        data: 1
    });
});

/* ── POST /bfhl ──────────────────────────────────────── */

router.post("/", async (req, res) => {
    try {
        const body = req.body;

        // Body must be a non-null object
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return error400(res, "Request body must be a JSON object");
        }

        const keys = Object.keys(body);

        // Exactly one key required
        if (keys.length === 0) {
            return error400(res, "Request body must contain exactly one key");
        }
        if (keys.length > 1) {
            return error400(res, "Request body must contain exactly one key");
        }

        const key = keys[0];
        let result;

        switch (key) {

            case "fibonacci":
                if (!isPositiveInt(body[key])) {
                    return error400(res, "fibonacci value must be a non-negative integer");
                }
                result = fibonacci(body[key]);
                break;

            case "prime":
                if (!isNonEmptyArrayOfInts(body[key])) {
                    return error400(res, "prime value must be a non-empty array of integers");
                }
                result = body[key].filter(isPrime);
                break;

            case "lcm":
                if (!isNonEmptyArrayOfPositiveInts(body[key])) {
                    return error400(res, "lcm value must be a non-empty array of positive integers");
                }
                result = lcm(body[key]);
                break;

            case "hcf":
                if (!isNonEmptyArrayOfPositiveInts(body[key])) {
                    return error400(res, "hcf value must be a non-empty array of positive integers");
                }
                result = hcf(body[key]);
                break;

            case "AI":
                if (typeof body[key] !== "string" || body[key].trim() === "") {
                    return error400(res, "AI value must be a non-empty string");
                }

                const prompt =
                    `Answer the following question in exactly ONE word only. ` +
                    `Do not add any punctuation, explanation, or extra words.\n\n` +
                    `Question: ${body[key]}`;

                const response = await axios.post(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_KEY}`,
                    { contents: [{ parts: [{ text: prompt }] }] },
                    { timeout: 10000 }
                );

                const raw =
                    response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
                result = raw.trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, "") || "No answer";
                break;

            default:
                return error400(res, `Unsupported key: "${key}"`);
        }

        res.status(200).json({
            is_success: true,
            official_email: process.env.EMAIL,
            data: result
        });

    } catch (e) {
        const msg = e.code === "ECONNABORTED"
            ? "AI request timed out"
            : "Processing failed";

        res.status(500).json({
            is_success: false,
            official_email: process.env.EMAIL,
            error: msg
        });
    }
});

module.exports = router;
