-- Listening recordings (and later Speaking answers) can be uploaded to the public media bucket.
update storage.buckets
   set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif','application/pdf','video/mp4','video/webm','video/quicktime',
                                  'audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/x-wav','audio/ogg','audio/webm']
 where id = 'media';
