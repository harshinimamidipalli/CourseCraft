const { Client } = require('pg');
require('dotenv').config();

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log("Connected to database successfully!");
    
    // Enable pgvector
    await client.query("CREATE EXTENSION IF NOT EXISTS vector;");
    console.log("pgvector extension check/enable completed.");
    
    // Create mentor_chats table
    console.log("Creating mentor_chats table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_chats (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL,
        sender TEXT NOT NULL CHECK (sender IN ('user', 'mentor')),
        message TEXT NOT NULL,
        citations JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );
    `);
    console.log("mentor_chats table created.");
    
    // Create mentor_memory table
    console.log("Creating mentor_memory table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_memory (
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL,
        weak_concepts JSONB DEFAULT '[]'::jsonb,
        strong_concepts JSONB DEFAULT '[]'::jsonb,
        favorite_explanation_style TEXT DEFAULT 'Standard academic explanation with examples',
        learning_pace TEXT DEFAULT 'Regular',
        uploaded_pdfs JSONB DEFAULT '[]'::jsonb,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        PRIMARY KEY (course_id, user_id)
      );
    `);
    console.log("mentor_memory table created.");
    
    // Create mentor_vectors table
    console.log("Creating mentor_vectors table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_vectors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
<<<<<<< HEAD
        embedding vector(3072),
=======
        embedding vector(768),
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        metadata JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );
    `);
    console.log("mentor_vectors table created.");
    
    // Create match_mentor_vectors function
    console.log("Creating match_mentor_vectors function...");
    await client.query(`
      CREATE OR REPLACE FUNCTION match_mentor_vectors (
<<<<<<< HEAD
        query_embedding vector(3072),
=======
        query_embedding vector(768),
>>>>>>> 5f8594a955db26b8e5282e9d4dbc04d343ad5e15
        match_threshold float,
        match_count int,
        filter_course_id uuid
      )
      RETURNS TABLE (
        id uuid,
        course_id uuid,
        content text,
        metadata jsonb,
        similarity float
      )
      LANGUAGE plpgsql AS $$
      BEGIN
        RETURN QUERY
        SELECT
          mentor_vectors.id,
          mentor_vectors.course_id,
          mentor_vectors.content,
          mentor_vectors.metadata,
          1 - (mentor_vectors.embedding <=> query_embedding) AS similarity
        FROM mentor_vectors
        WHERE mentor_vectors.course_id = filter_course_id
          AND 1 - (mentor_vectors.embedding <=> query_embedding) > match_threshold
        ORDER BY mentor_vectors.embedding <=> query_embedding
        LIMIT match_count;
      END;
      $$;
    `);
    console.log("match_mentor_vectors function created.");
    
    console.log("Database schema setup for AI Mentor completed successfully! 🎉");
  } catch (err) {
    console.error("Database schema setup error:", err);
  } finally {
    await client.end();
  }
}

run();
