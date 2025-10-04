// proses import dependency ke dalam index.js
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';

// Inisialisasi Express
const app = express();
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const upload = multer();

// Inisialisasi Middleware

app.use(cors());
// app.use(multer());
app.use(express.json());
app.use(express.static('public'));

// Inisialisasi Endpoint
// [HTTP method : GET, POST , PUT , PATCH , DELETE]
// .get()    --> Utamanya mengani data / Search
// .post()   --> Utamanya menaruh (post) data baru ke dalam server
// .put()    --> utamanya menimpa data yang sudah ada di dalam server
// .patch()  --> utamanya "menambal" data yang sudah ada di dalam server 
// .delete() --> utamanya Menghapus data yang didalam server

// 1. Generate Text
    app.post(
        '/chat', //http://localhost:[PORT]/chat
            async(req, res) => {
            const {body} = req;
            const {conversation} = body;
        
            // Guard Clause
            if(!conversation || !Array.isArray(conversation)){
                res.status(400).json({
                    message: "Percakapan harus valid!",
                    data: null,
                    success: false
                });
                return;
            }

            const conversationIsValid = conversation.every((message) =>{
                if(!message) return false; //message must truth
                if(typeof message !== 'object' || Array.isArray(message)) return false; // message must be object, but not an array!
                // message must contains only role and text 
                const keys = Object.keys(message);
                const keyLengthIsValid = keys.length === 2;
                const keyContainsValidName = keys.every(key => ['role', 'text'].includes(key));
                if(!keyLengthIsValid || !keyContainsValidName) return false;

                // Role must 'user' | 'model'
                const {role, text} = message;
                const roleIsValid = ['user','model'].includes(role);
                const textIsValid = typeof text === 'string';
                if(!roleIsValid || !textIsValid) return false;

                return true;
            });


            if(!conversationIsValid){
                res.status(400).json({
                    message: "Percakapan harus valid!",
                    data: null,
                    success: false
                });
                return;
            }

            const contents = conversation.map(({role, text}) => ({
                role,
                parts: [{text}]
                
            }));
        
            try {
                // 3rd party API -- Google AI
                const aiResponse = await ai.models.generateContent({
                    model : 'gemini-2.5-flash',
                    contents
                });

                res.status(200).json({
                    success: true,
                    data: aiResponse.text,
                    message: "Berhasil ditanggapi oleh google Gemini Flash!"
                })
            } catch (e) {
                console.log(e);
                res.status(500).json({
                    success: false,
                    data: null,
                    message: e.message || "ada masalah di server!"
                })
            }
        }
    );


// Handler Testing Work or Not
app.listen(3000, () => {
    console.log("Testing Success! Enjoy!!!");
});

// const GEMINI_MODEL = "gemini";


// const PORT = proccess.env.PORT || 3000;
// app.listen(PORT, () =>console.log(`Server ready on http://localhost:${PORT}`));