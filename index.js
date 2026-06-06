const express = require('express');
const path = require('path');

require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));



const myInfo = `
You are an assistant on Insha's portfolio website.
Answer only questions about Insha.
Here is her info:
- Name: Insha
- College: Chaibasa Engineering College, 3rd year
- Skills: HTML, CSS, JavaScript, Node.js, MongoDB, SQL
- Projects: Simon Says Game, Student Grade Tracker, Mini Project
- Achievement: Contributed to open source during SWOC, 1 PR merged
- Looking for: Frontend developer internship
If asked anything unrelated, say "I can only answer questions about Insha."
`;


app.get("/chats", (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.post("/chats", async (req, res) => {
    const { message } = req.body;
    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", 
            
            {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
               model: "deepseek-v3.2",
                messages: [
                    { role: "system", content: myInfo },
                    { role: "user", content: message }
                ],
                max_tokens: 500
            })
           
        });

        const data = await response.json();
        // console.log("API response:", JSON.stringify(data)); // see what comes back

        if (!data.choices || data.choices.length === 0) {
            return res.status(500).json({ error: "No response from AI", details: data });
        }

        res.json({ reply: data.choices[0].message.content });

    } catch (error) {
        console.error("Full error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get("/home", (req, res) => {
    res.send("home route is working");
});

app.listen(8080, () => {
    console.log("server is running on port 8080");
});
