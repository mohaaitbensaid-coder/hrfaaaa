const { supabase } = require('../_utils/supabase');
const bcrypt = require('bcryptjs');

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { email, password, name, city, role } = req.body;

    if (!email || !password || !name || !role) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        // 1. Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) throw authError;

        // 2. Add profile info to public table
        const { error: profileError } = await supabase
            .from('profiles')
            .insert([
                {
                    id: authData.user.id,
                    full_name: name,
                    city,
                    role,
                    email
                }
            ]);

        if (profileError) throw profileError;

        return res.status(200).json({ message: 'User created successfully', user: authData.user });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
