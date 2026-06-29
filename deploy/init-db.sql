-- DocFusion Enterprise - Database Initialization
-- This runs automatically on first PostgreSQL container start.

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Full-text search configuration
CREATE TEXT SEARCH CONFIGURATION docfusion_english (COPY = english);
ALTER TEXT SEARCH CONFIGURATION docfusion_english
    ALTER MAPPING FOR hword, hword_part, word
    WITH unaccent, english_stem;
