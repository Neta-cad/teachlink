const supabase = require('../config/supabase');

// Uploads a file buffer to Supabase Storage and returns its public URL
async function uploadToSupabase(file, folder) {
  if (!file) return null;

  const fileExt = file.originalname.split('.').pop();
  const fileName = `${folder}/${Date.now()}-${Math.round(Math.random() * 1e9)}.${fileExt}`;

  const { error } = await supabase.storage
    .from('uploads')
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    throw error;
  }

  const { data } = supabase.storage.from('uploads').getPublicUrl(fileName);
  return data.publicUrl;
}

module.exports = uploadToSupabase;