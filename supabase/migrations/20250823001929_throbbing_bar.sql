-- FaceMatch Database Schema
-- This schema defines the structure for storing face data and user information

-- Enable UUID extension for generating unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create faces table to store face recognition data
CREATE TABLE IF NOT EXISTS faces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    image_url TEXT NOT NULL,
    face_descriptor FLOAT8[] NOT NULL,
    user_name VARCHAR(255) DEFAULT 'Anonymous',
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_faces_uploaded_at ON faces(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_faces_user_name ON faces(user_name);
CREATE INDEX IF NOT EXISTS idx_faces_created_at ON faces(created_at DESC);

-- Create storage bucket for face images (if using Supabase)
-- This would typically be done through the Supabase dashboard or CLI
-- INSERT INTO storage.buckets (id, name, public) VALUES ('face-images', 'face-images', true);

-- Create storage policies for face images bucket
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'face-images');
-- CREATE POLICY "Authenticated users can upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'face-images' AND auth.role() = 'authenticated');

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_faces_updated_at 
    BEFORE UPDATE ON faces 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Add some constraints for data validation
ALTER TABLE faces ADD CONSTRAINT check_image_url_not_empty CHECK (LENGTH(image_url) > 0);
ALTER TABLE faces ADD CONSTRAINT check_face_descriptor_not_empty CHECK (array_length(face_descriptor, 1) > 0);
ALTER TABLE faces ADD CONSTRAINT check_user_name_length CHECK (LENGTH(user_name) <= 255);

-- Create a view for face statistics
CREATE OR REPLACE VIEW face_statistics AS
SELECT 
    COUNT(*) as total_faces,
    COUNT(CASE WHEN uploaded_at >= NOW() - INTERVAL '24 hours' THEN 1 END) as recent_uploads,
    COUNT(CASE WHEN uploaded_at >= NOW() - INTERVAL '7 days' THEN 1 END) as weekly_uploads,
    COUNT(CASE WHEN uploaded_at >= NOW() - INTERVAL '30 days' THEN 1 END) as monthly_uploads,
    MIN(uploaded_at) as first_upload,
    MAX(uploaded_at) as latest_upload
FROM faces;

-- Create a function to find similar faces (for future use)
CREATE OR REPLACE FUNCTION find_similar_faces(
    target_descriptor FLOAT8[],
    similarity_threshold FLOAT8 DEFAULT 0.6,
    max_results INTEGER DEFAULT 10
)
RETURNS TABLE(
    id UUID,
    image_url TEXT,
    user_name VARCHAR(255),
    uploaded_at TIMESTAMPTZ,
    similarity_score FLOAT8
) AS $$
BEGIN
    -- This is a placeholder function
    -- In a real implementation, you would use a vector similarity function
    -- For now, we'll return an empty result set
    RETURN QUERY
    SELECT 
        f.id,
        f.image_url,
        f.user_name,
        f.uploaded_at,
        0.0::FLOAT8 as similarity_score
    FROM faces f
    WHERE FALSE; -- Placeholder condition
END;
$$ LANGUAGE plpgsql;

-- Add comments for documentation
COMMENT ON TABLE faces IS 'Stores face recognition data including image URLs and face descriptors';
COMMENT ON COLUMN faces.id IS 'Unique identifier for each face record';
COMMENT ON COLUMN faces.image_url IS 'URL to the stored face image';
COMMENT ON COLUMN faces.face_descriptor IS 'Array of floating point numbers representing the face features';
COMMENT ON COLUMN faces.user_name IS 'Name provided by the user (optional, defaults to Anonymous)';
COMMENT ON COLUMN faces.uploaded_at IS 'Timestamp when the face was uploaded';
COMMENT ON VIEW face_statistics IS 'Provides aggregated statistics about face uploads';