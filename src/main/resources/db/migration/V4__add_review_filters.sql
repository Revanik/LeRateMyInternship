-- Older reviews retain unknown values; new submissions require these fields.
ALTER TABLE review
    ADD COLUMN location VARCHAR(200),
    ADD COLUMN major VARCHAR(200),
    ADD COLUMN paid BOOLEAN;
