const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function test() {
    const { data, error } = await supabase.from('course_content').select('id').limit(1);
    if(data && data.length > 0) {
        const id = data[0].id;
        const res = await supabase.from('course_content').update({ quiz_history: '[]' }).eq('id', id);
        console.log(res.error ? res.error.message : "Success");
    }
}
test();
