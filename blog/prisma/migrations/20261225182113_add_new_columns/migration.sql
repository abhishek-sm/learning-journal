-- AlterTable
ALTER TABLE "users" ADD COLUMN     "aboutBody" TEXT NOT NULL DEFAULT 'I''m a software engineer who is endlessly curious — about how things work, why they work that way, and what happens at the edges of what I already understand.

This site is my personal learning journal: a place where I write down what I''m learning, whether that''s a physics idea I finally understood, a programming pattern worth remembering, or a book that changed how I think. It isn''t polished for an audience — it''s polished for my future self, so ideas don''t evaporate the moment I move on to the next thing.',
ADD COLUMN     "aboutCta" TEXT NOT NULL DEFAULT 'If you''ve found your way here, welcome. Browse by category, or start with the latest articles.',
ADD COLUMN     "homeSubtitle" TEXT NOT NULL DEFAULT 'A living archive of what I''m learning — physics, biology, programming, philosophy, and everything in between. Written to be reread.',
ADD COLUMN     "homeTitle" TEXT NOT NULL DEFAULT 'My Learning Journal';
