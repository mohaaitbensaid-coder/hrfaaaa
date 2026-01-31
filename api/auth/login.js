const { supabase } = require('../_utils/supabase');

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Missing email or password' });
    }

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;

        // Fetch profile info
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        return res.status(200).json({
            message: 'Login successful',
            token: data.session.access_token,
            user: {
                ...data.user,
                profile
            }
        });
    } catch (error) {
        return res.status(401).json({ error: error.message });
    }
};
