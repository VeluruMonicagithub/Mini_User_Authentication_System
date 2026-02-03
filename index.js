const express = require('express');
const bcrypt = require('bcrypt');
const supabase = require('./config/supabase');
require('dotenv').config();

const app = express();
app.use(express.json());

app.post('/signup', async (req, res) => {
    try {
        const { name, email, age, location, password } = req.body;

        if (!name || !email || !age || !location || !password) {
            return res.status(400).json({ error: "All fields are required" });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const { data, error } = await supabase
            .from('users')
            .insert([{ name, email, age, location, password: hashedPassword }]);

        if (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: "Email already registered" });
            }
            throw error;
        }

        res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/myprofile', async (req, res) => {
    try {
        const { name } = req.query;

        if (!name) {
            return res.status(400).json({ error: "Name query parameter is required" });
        }

        const { data, error } = await supabase
            .from('users')
            .select('id, name, email, age, location')
            .eq('name', name)
            .single();

        if (error || !data) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));