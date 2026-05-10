import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://monrabexahnribcqtxgb.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vbnJhYmV4YWhucmliY3F0eGdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczMTc1ODEsImV4cCI6MjA5Mjg5MzU4MX0.r2p0gCUUgV3p5ToZyX_4iMzYRpdCVfHPhVG-4L166jg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)