const { supabase } = require('../_utils/supabase');

module.exports = async (req, res) => {
    const { query, city } = req.query;

    try {
        let supabaseQuery = supabase
            .from('profiles')
            .select('*')
            .eq('role', 'artisan');

        if (query) {
            supabaseQuery = supabaseQuery.or(`full_name.ilike.%${query}%,bio.ilike.%${query}%`);
        }

        if (city) {
            supabaseQuery = supabaseQuery.eq('city', city);
        }

        const { data, error } = await supabaseQuery;

        if (error) throw error;

        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
