const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function listContent() {
    console.log("📊 Listing ALL content in course_content table...");
    const { data, error } = await supabase
        .from('course_content')
        .select('*');
    
    if (error) {
        console.error("❌ Error:", error.message);
    } else {
        console.log(`✅ Found ${data.length} total videos across all courses.`);
        data.forEach(v => {
            console.log(`- [Course: ${v.course_id}] Video: ${v.title} (ID: ${v.video_id})`);
        });
    }

    console.log("\n📚 Listing ALL courses...");
    const { data: courses, error: cError } = await supabase
        .from('courses')
        .select('*');
    
    if (cError) {
        console.error("❌ Error:", cError.message);
    } else {
        courses.forEach(c => {
            console.log(`- Course: ${c.concept} (ID: ${c.id}) UID: ${c.firebase_uid}`);
        });
    }
}

listContent();
