require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const Feedback = require('./models/Feedback');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser:true, useUnifiedTopology:true })
.then(()=> console.log('MongoDB connected'))
.catch(err => console.error(err));

// POST /api/feedback
app.post('/api/feedback', async (req,res)=>{
try{
    const { name, email, message, rating } = req.body;
    if(!name || !message) return res.status(400).json({ error: 'Name and message required' });
    const fb = new Feedback({ name, email, message, rating });
    await fb.save();
    return res.status(201).json(fb);
}catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
}
});

// GET /api/feedback
app.get('/api/feedback', async (req,res)=>{
try{
    const all = await Feedback.find().sort({ createdAt: -1 });
    res.json(all);
}catch(err){
    res.status(500).json({ error: 'Server error' });
}
});

// Optional: GET /api/stats
app.get('/api/stats', async (req,res)=>{
try{
    const total = await Feedback.countDocuments();
    const agg = await Feedback.aggregate([
    { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);
    const avgRating = agg[0] ? Number(agg[0].avgRating.toFixed(2)) : 0;
    const positive = await Feedback.countDocuments({ rating: { $gte: 4 } });
    const negative = await Feedback.countDocuments({ rating: { $lt: 3 } });
    res.json({ total, avgRating, positive, negative });
}catch(err){
    res.status(500).json({ error: 'Server error' });
}
});

app.listen(PORT, ()=> console.log(`Server listening on ${PORT}`));
